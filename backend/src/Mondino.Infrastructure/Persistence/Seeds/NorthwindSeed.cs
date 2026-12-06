using Microsoft.EntityFrameworkCore;
using Mondino.Application.Persistence;
using Mondino.Domain.Offices;
using Mondino.Domain.Teams;

namespace Mondino.Infrastructure.Persistence.Seeds;

/// <summary>
/// The sample team of the mocks, Northwind, with its invite link, its twelve teammates at their
/// cities, its three offices and the seven more teammates who work from them (docs/adr/0032). Until
/// a team can be made (journey 5), the seed is how one comes to exist. It adds only what is
/// missing: a Northwind seeded before it had offices is given them.
/// </summary>
internal sealed class NorthwindSeed : ISeedStep
{
    public const string InviteToken = "northwind-7Kq2";

    private static readonly DateTimeOffset FirstJoined = new(2025, 9, 1, 9, 0, 0, TimeSpan.Zero);

    // Oldest first: the last five are the five who joined most recently.
    private static readonly (string Name, string Colour, string City)[] Cast =
    [
        ("Tomás Herrera", "teammate-11", "Mexico City"),
        ("Jordan Lee", "teammate-12", "Austin"),
        ("Chloé Martin", "teammate-10", "São Paulo"),
        ("Luca Ferri", "teammate-13", "Milan"),
        ("Priya Raman", "teammate-7", "Bengaluru"),
        ("Aiko Tanaka", "teammate-8", "Tokyo"),
        ("Noah Williams", "teammate-9", "Melbourne"),
        ("Ahmed Al-Sayed", "teammate-6", "Dubai"),
        ("Kwame Mensah", "teammate-5", "Accra"),
        ("Lena Fischer", "teammate-4", "Berlin"),
        ("Liam O’Connor", "teammate-3", "Dublin"),
        ("Mara Lindqvist", "teammate-2", "Stockholm"),
    ];

    private static readonly (string Name, string CountryCode, string Region, double Latitude, double Longitude, string TimeZoneId)[] Cities =
    [
        ("Mexico City", "MX", "Mexico City", 19.4326, -99.1332, "America/Mexico_City"),
        ("Austin", "US", "Texas", 30.2672, -97.7431, "America/Chicago"),
        ("São Paulo", "BR", "São Paulo", -23.5505, -46.6333, "America/Sao_Paulo"),
        ("Dublin", "IE", "Leinster", 53.3498, -6.2603, "Europe/Dublin"),
        ("Accra", "GH", "Greater Accra", 5.6037, -0.1870, "Africa/Accra"),
        ("Milan", "IT", "Lombardy", 45.4642, 9.19, "Europe/Rome"),
        ("Berlin", "DE", "State of Berlin", 52.52, 13.405, "Europe/Berlin"),
        ("Stockholm", "SE", "Stockholm", 59.3293, 18.0686, "Europe/Stockholm"),
        ("Dubai", "AE", "Dubai", 25.2048, 55.2708, "Asia/Dubai"),
        ("Bengaluru", "IN", "Karnataka", 12.9716, 77.5946, "Asia/Kolkata"),
        ("Tokyo", "JP", "Tokyo", 35.6762, 139.6503, "Asia/Tokyo"),
        ("Melbourne", "AU", "Victoria", -37.8136, 144.9631, "Australia/Melbourne"),
        ("Toronto", "CA", "Ontario", 43.6532, -79.3832, "America/Toronto"),
        ("Rome", "IT", "Lazio", 41.9028, 12.4964, "Europe/Rome"),
    ];

    private static readonly DateTimeOffset FirstOfficeAdded = new(2025, 8, 18, 9, 0, 0, TimeSpan.Zero);

    // The cast's offices, in the order they were added (L2-058).
    private static readonly (string Name, string City, string StreetAddress, int Desks, TimeOnly OpensAt, TimeOnly ClosesAt, bool IsHeadquarters)[] Offices =
    [
        ("Toronto", "Toronto", "200 Wellington St W, Floor 9, Toronto, ON M5V 3C7", 40, new(9, 0), new(17, 30), true),
        ("Milan", "Milan", "Via Tortona 31, 20144 Milano MI", 16, new(9, 0), new(18, 0), false),
        ("Rome", "Rome", "Via del Corso 184, 00187 Roma RM", 10, new(9, 0), new(18, 0), false),
    ];

    // The seven teammates who work from an office and are not among the twelve (docs/adr/0032).
    // They joined before the twelve's five most recent, so the Join screen's avatars stay the
    // mocks', and Giulia after Luca, so Milan's card draws them in the mocks' order.
    private static readonly (string Name, string Colour, string Office, DateTimeOffset JoinedAt)[] OfficeCast =
    [
        ("Ethan Clarke", "teammate-4", "Toronto", FirstJoined.AddDays(-7)),
        ("Maya Singh", "teammate-6", "Toronto", FirstJoined.AddDays(-6)),
        ("Olivia Tremblay", "teammate-8", "Toronto", FirstJoined.AddDays(-5)),
        ("Daniel Okoro", "teammate-10", "Toronto", FirstJoined.AddDays(-4)),
        ("Marco Conti", "teammate-3", "Rome", FirstJoined.AddDays(-3)),
        ("Chiara De Luca", "teammate-11", "Rome", FirstJoined.AddDays(-2)),
        ("Giulia Romano", "teammate-7", "Milan", FirstJoined.AddDays(3).AddHours(3)),
    ];

    // Luca, of the twelve, works from Milan.
    private static readonly (string Name, string Office)[] AlsoAtAnOffice = [("Luca Ferri", "Milan")];

    public async Task SeedAsync(IAppDbContext database, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(database);
        var cities = await CitiesAsync(database, cancellationToken);
        var team = await database.Teams
            .Include(t => t.Teammates)
            .Include(t => t.Offices)
            .SingleOrDefaultAsync(t => t.InviteToken == InviteToken, cancellationToken);
        if (team is null)
        {
            team = new Team(Guid.NewGuid(), "Northwind", InviteToken);
            for (var i = 0; i < Cast.Length; i++)
            {
                var (name, colour, city) = Cast[i];
                team.Add(Guid.NewGuid(), name, colour, cities[city], FirstJoined.AddDays(i));
            }

            database.Teams.Add(team);
        }

        var offices = OfficesOf(database, team, cities);
        foreach (var (name, colour, office, joinedAt) in OfficeCast)
        {
            var teammate = team.Teammates.FirstOrDefault(t => t.Name == name)
                ?? team.Add(Guid.NewGuid(), name, colour, offices[office].City, joinedAt);
            WorkFrom(database, teammate, offices[office]);
        }

        foreach (var (name, office) in AlsoAtAnOffice)
        {
            if (team.Teammates.FirstOrDefault(t => t.Name == name) is { } teammate)
            {
                WorkFrom(database, teammate, offices[office]);
            }
        }
    }

    private static async Task<Dictionary<string, City>> CitiesAsync(IAppDbContext database, CancellationToken cancellationToken)
    {
        var known = await database.Cities.ToListAsync(cancellationToken);
        var cities = new Dictionary<string, City>();
        foreach (var (name, countryCode, region, latitude, longitude, timeZoneId) in Cities)
        {
            var city = known.FirstOrDefault(c => c.Name == name && c.CountryCode == countryCode);
            if (city is null)
            {
                city = new City(Guid.NewGuid(), name, countryCode, new Position(latitude, longitude), timeZoneId, region: region);
                database.Cities.Add(city);
            }

            cities[name] = city;
        }

        return cities;
    }

    /// <summary>The team's offices by name, the cast's added where missing.</summary>
    private static Dictionary<string, Office> OfficesOf(IAppDbContext database, Team team, Dictionary<string, City> cities)
    {
        var offices = new Dictionary<string, Office>();
        for (var i = 0; i < Offices.Length; i++)
        {
            var (name, city, streetAddress, desks, opensAt, closesAt, isHeadquarters) = Offices[i];
            var office = team.Offices.FirstOrDefault(o => o.Name == name);
            if (office is null)
            {
                office = new Office(
                    Guid.NewGuid(), team.Id, name, streetAddress, cities[city], desks,
                    new OfficeHours(opensAt, closesAt), isHeadquarters, FirstOfficeAdded.AddDays(i));
                database.Offices.Add(office);
            }

            offices[name] = office;
        }

        return offices;
    }

    /// <summary>
    /// Sets the office a teammate works from through the change tracker, as data a future design
    /// would set: nothing in the product sets it (docs/adr/0032).
    /// </summary>
    private static void WorkFrom(IAppDbContext database, Teammate teammate, Office office)
    {
        if (teammate.OfficeId is null)
        {
            database.Teammates.Entry(teammate).Property(t => t.OfficeId).CurrentValue = office.Id;
        }
    }
}
