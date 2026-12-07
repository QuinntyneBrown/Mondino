using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Mondino.Domain.Offices;
using Mondino.Domain.Teams;
using Mondino.Infrastructure.Persistence;

namespace Mondino.Tests.Support;

/// <summary>An office as a test asks for it: its name, city, street address, desks and hours.</summary>
public sealed record OfficeSpec(
    string Name,
    Application.Cities.KnownCity City,
    string StreetAddress,
    int Desks,
    TimeOnly OpensAt,
    TimeOnly ClosesAt,
    bool IsHeadquarters = false);

/// <summary>
/// Gives a team offices and sets who works where, as stored. Nothing in the product sets
/// <see cref="Teammate.OfficeId"/>, so a test sets it through EF Core's change tracker, as the seed
/// does (docs/adr/0032).
/// </summary>
public static class Offices
{
    public static readonly OfficeSpec Toronto = new(
        "Toronto", KnownCities.Toronto, "200 Wellington St W, Floor 9, Toronto, ON M5V 3C7", 40, new(9, 0), new(17, 30), IsHeadquarters: true);

    public static readonly OfficeSpec Milan = new(
        "Milan", KnownCities.Milan, "Via Tortona 31, 20144 Milano MI", 16, new(9, 0), new(18, 0));

    public static readonly OfficeSpec Rome = new(
        "Rome", KnownCities.Rome, "Via del Corso 184, 00187 Roma RM", 10, new(9, 0), new(18, 0));

    /// <summary>Adds the offices to the team, in the order given, a minute apart; answers their ids.</summary>
    public static async Task<IReadOnlyList<Guid>> AddOfficesAsync(this MondinoApi api, Guid teamId, params OfficeSpec[] specs)
    {
        await using var scope = api.Services.CreateAsyncScope();
        var database = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var ids = new List<Guid>();
        for (var i = 0; i < specs.Length; i++)
        {
            var spec = specs[i];
            var city = await database.Cities.FirstOrDefaultAsync(c => c.DirectoryId == spec.City.CityId)
                ?? new City(Guid.NewGuid(), spec.City.Name, spec.City.CountryCode, new Position(spec.City.Latitude, spec.City.Longitude), spec.City.TimeZoneId, spec.City.CityId, spec.City.Region);
            var office = new Office(
                Guid.NewGuid(), teamId, spec.Name, spec.StreetAddress, city, spec.Desks,
                new OfficeHours(spec.OpensAt, spec.ClosesAt), spec.IsHeadquarters, MondinoApi.Now.AddDays(-30).AddMinutes(i));
            database.Offices.Add(office);
            ids.Add(office.Id);
        }

        await database.SaveChangesAsync(CancellationToken.None);
        return ids;
    }

    /// <summary>Adds a teammate to the team at the office's city, working from it; answers their id.</summary>
    public static async Task<Guid> AddTeammateAtOfficeAsync(this MondinoApi api, Guid officeId, string name, string colour)
    {
        await using var scope = api.Services.CreateAsyncScope();
        var database = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var office = await database.Offices.Include(o => o.City).SingleAsync(o => o.Id == officeId);
        var team = await database.Teams.SingleAsync(t => t.Id == office.TeamId);
        var teammate = team.Add(Guid.NewGuid(), name, colour, office.City, MondinoApi.Now.AddDays(-10));
        database.Entry(teammate).Property(t => t.OfficeId).CurrentValue = officeId;
        await database.SaveChangesAsync(CancellationToken.None);
        return teammate.Id;
    }

    /// <summary>Sets the office a teammate works from, as stored.</summary>
    public static async Task WorkFromAsync(this MondinoApi api, Guid teammateId, Guid? officeId)
    {
        await using var scope = api.Services.CreateAsyncScope();
        var database = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var teammate = await database.Teammates.SingleAsync(t => t.Id == teammateId);
        database.Entry(teammate).Property(t => t.OfficeId).CurrentValue = officeId;
        await database.SaveChangesAsync(CancellationToken.None);
    }

    /// <summary>The id of the team's office of that name.</summary>
    public static async Task<Guid> OfficeIdAsync(this MondinoApi api, Guid teamId, string name)
    {
        await using var scope = api.Services.CreateAsyncScope();
        var database = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        return await database.Offices.Where(o => o.TeamId == teamId && o.Name == name).Select(o => o.Id).SingleAsync();
    }
}
