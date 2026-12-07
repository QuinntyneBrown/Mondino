// Acceptance Test
// Traces to: L2-059
// Description: Each office carries what the browser needs to work out its time and whether it is
// open: its city's time zone, its hours in its own time and its closures, and no time or status

using System.Text.Json;
using Mondino.Tests.Support;
using static Mondino.Tests.Support.Offices;

namespace Mondino.Tests.Offices;

public sealed class OfficeTimeTests
{
    [Fact]
    public async Task Each_office_carries_its_time_zone_its_hours_and_its_closures_and_no_time_or_status()
    {
        // Given Liam's team works from Toronto, open 09:00 to 17:30, and Milan, open 09:00 to 18:00
        await using var api = new MondinoApi();
        using var client = api.CreateSecureClient();
        var liam = await api.MakeTeamAsync(client);
        await api.AddOfficesAsync(liam.TeamId, Toronto, Milan);

        // When Liam reads the team's offices
        using var request = liam.Request(HttpMethod.Get, $"/api/teams/{liam.TeamId}/offices");
        using var response = await client.SendAsync(request);
        response.EnsureSuccessStatusCode();
        using var body = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var cards = body.RootElement.GetProperty("offices").EnumerateArray().ToList();

        // Then Toronto answers America/Toronto, "09:00" and "17:30", and Milan Europe/Rome and "18:00"
        Assert.Equal("America/Toronto", cards[0].GetProperty("city").GetProperty("timeZoneId").GetString());
        Assert.Equal("09:00", cards[0].GetProperty("opensAt").GetString());
        Assert.Equal("17:30", cards[0].GetProperty("closesAt").GetString());
        Assert.Equal("Europe/Rome", cards[1].GetProperty("city").GetProperty("timeZoneId").GetString());
        Assert.Equal("18:00", cards[1].GetProperty("closesAt").GetString());

        // And each carries its closures, none until the calendars fill them (journey 35)
        Assert.All(cards, card => Assert.Equal(JsonValueKind.Array, card.GetProperty("closures").ValueKind));
        Assert.All(cards, card => Assert.Equal(0, card.GetProperty("closures").GetArrayLength()));

        // And no office carries a local time or a status: the browser works them out
        Assert.All(cards, card => Assert.DoesNotContain(
            card.EnumerateObject().Select(property => property.Name),
            name => name is "localTime" or "time" or "status" or "officeStatus"));
    }
}
