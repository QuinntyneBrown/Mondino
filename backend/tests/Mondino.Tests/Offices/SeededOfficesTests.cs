// Acceptance Test
// Traces to: L2-058
// Description: The seed gives Northwind the cast's three offices and the teammates who work from
// them, once, however often it runs (docs/adr/0032)

using System.Net;
using System.Text.Json;
using Mondino.Tests.Support;

namespace Mondino.Tests.Offices;

public sealed class SeededOfficesTests
{
    [Fact]
    public async Task A_seeded_Northwind_works_from_Toronto_Milan_and_Rome_with_their_teammates()
    {
        // Given the seed has run, twice, and Sofia has joined Northwind and works from Milan
        await using var api = new MondinoApi();
        await api.SeedAsync();
        await api.SeedAsync();
        using var client = api.CreateSecureClient();
        var sofia = await api.JoinNorthwindAsync(client);
        var milan = await api.OfficeIdAsync(sofia.TeamId, "Milan");
        await api.WorkFromAsync(sofia.TeammateId, milan);

        // When she reads Northwind's offices
        using var request = sofia.Request(HttpMethod.Get, $"/api/teams/{sofia.TeamId}/offices");
        using var response = await client.SendAsync(request);

        // Then they are the cast's three, in order, and nine teammates work from one of them
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        using var body = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var root = body.RootElement;
        Assert.Equal(9, root.GetProperty("inOfficeCount").GetInt32());
        var offices = root.GetProperty("offices").EnumerateArray().ToList();
        Assert.Equal(["Toronto", "Milan", "Rome"], offices.Select(o => o.GetProperty("name").GetString()));
        Assert.Equal(
            ["200 Wellington St W, Floor 9, Toronto, ON M5V 3C7", "Via Tortona 31, 20144 Milano MI", "Via del Corso 184, 00187 Roma RM"],
            offices.Select(o => o.GetProperty("streetAddress").GetString()));
        Assert.Equal([40, 16, 10], offices.Select(o => o.GetProperty("desks").GetInt32()));
        Assert.Equal(["17:30", "18:00", "18:00"], offices.Select(o => o.GetProperty("closesAt").GetString()));
        Assert.Equal([true, false, false], offices.Select(o => o.GetProperty("isHeadquarters").GetBoolean()));
        Assert.Equal([false, true, false], offices.Select(o => o.GetProperty("isViewers").GetBoolean()));

        // And each office's teammates are the cast's, in their colours, Sofia first in Milan
        string[] Who(int office) => offices[office].GetProperty("teammates").EnumerateArray()
            .Select(t => $"{t.GetProperty("name").GetString()} {t.GetProperty("colour").GetString()}").ToArray();
        Assert.Equal(["Ethan Clarke teammate-4", "Maya Singh teammate-6", "Olivia Tremblay teammate-8", "Daniel Okoro teammate-10"], Who(0));
        Assert.Equal(["Sofia Bianchi teammate-1", "Luca Ferri teammate-13", "Giulia Romano teammate-7"], Who(1));
        Assert.Equal(["Marco Conti teammate-3", "Chiara De Luca teammate-11"], Who(2));
    }
}
