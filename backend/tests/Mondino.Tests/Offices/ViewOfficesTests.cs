// Acceptance Test
// Traces to: L2-058, L2-063, L2-007, L2-043
// Description: A teammate reads their team's offices in the order they were added, each with its
// teammates by name, initials and colour only; no session is 401 and another team is 404

using System.Net;
using System.Text.Json;
using Mondino.Tests.Support;
using static Mondino.Tests.Support.Offices;

namespace Mondino.Tests.Offices;

public sealed class ViewOfficesTests
{
    [Fact]
    public async Task A_teammate_reads_the_teams_offices_in_the_order_they_were_added_with_who_works_where()
    {
        // Given Liam made Southwind, which works from Toronto (its HQ), Milan and Rome, added in that
        // order, with four teammates in Toronto, Liam and one more in Milan, and two in Rome
        await using var api = new MondinoApi();
        using var client = api.CreateSecureClient();
        var liam = await api.MakeTeamAsync(client);
        var offices = await api.AddOfficesAsync(liam.TeamId, Toronto, Milan, Rome);
        var (toronto, milan, rome) = (offices[0], offices[1], offices[2]);
        var ethan = await api.AddTeammateAtOfficeAsync(toronto, "Ethan Clarke", "teammate-4");
        await api.AddTeammateAtOfficeAsync(toronto, "Maya Singh", "teammate-6");
        await api.AddTeammateAtOfficeAsync(toronto, "Olivia Tremblay", "teammate-8");
        await api.AddTeammateAtOfficeAsync(toronto, "Daniel Okoro", "teammate-10");
        await api.WorkFromAsync(liam.TeammateId, milan);
        await api.AddTeammateAtOfficeAsync(milan, "Giulia Romano", "teammate-7");
        await api.AddTeammateAtOfficeAsync(rome, "Marco Conti", "teammate-3");
        await api.AddTeammateAtOfficeAsync(rome, "Chiara De Luca", "teammate-11");

        // When Liam reads Southwind's offices
        using var request = liam.Request(HttpMethod.Get, $"/api/teams/{liam.TeamId}/offices");
        using var response = await client.SendAsync(request);

        // Then they are Toronto, Milan and Rome in that order, eight teammates work from one of them
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        using var body = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var root = body.RootElement;
        Assert.Equal(8, root.GetProperty("inOfficeCount").GetInt32());
        var cards = root.GetProperty("offices").EnumerateArray().ToList();
        Assert.Equal(["Toronto", "Milan", "Rome"], cards.Select(card => card.GetProperty("name").GetString()));

        // And Toronto is the HQ, with its street address, city, desks, hours and four teammates
        var first = cards[0];
        Assert.Equal(toronto, first.GetProperty("id").GetGuid());
        Assert.Equal("200 Wellington St W, Floor 9, Toronto, ON M5V 3C7", first.GetProperty("streetAddress").GetString());
        Assert.Equal(40, first.GetProperty("desks").GetInt32());
        Assert.Equal("09:00", first.GetProperty("opensAt").GetString());
        Assert.Equal("17:30", first.GetProperty("closesAt").GetString());
        Assert.True(first.GetProperty("isHeadquarters").GetBoolean());
        Assert.False(first.GetProperty("isViewers").GetBoolean());
        var city = first.GetProperty("city");
        Assert.Equal("Toronto", city.GetProperty("cityName").GetString());
        Assert.Equal("Ontario", city.GetProperty("region").GetString());
        Assert.Equal("CA", city.GetProperty("countryCode").GetString());
        Assert.Equal("America/Toronto", city.GetProperty("timeZoneId").GetString());
        var teammates = first.GetProperty("teammates").EnumerateArray().ToList();
        Assert.Equal(
            ["Ethan Clarke", "Maya Singh", "Olivia Tremblay", "Daniel Okoro"],
            teammates.Select(teammate => teammate.GetProperty("name").GetString()));

        // And each teammate on a card is their id, name, initials and colour, and nothing more
        var ethanOnCard = teammates[0];
        Assert.Equal(ethan, ethanOnCard.GetProperty("teammateId").GetGuid());
        Assert.Equal("EC", ethanOnCard.GetProperty("initials").GetString());
        Assert.Equal("teammate-4", ethanOnCard.GetProperty("colour").GetString());
        Assert.Equal(
            ["colour", "initials", "name", "teammateId"],
            ethanOnCard.EnumerateObject().Select(property => property.Name).Order(StringComparer.Ordinal));

        // And Milan is the viewer's, not the HQ, with the viewer first; Rome is neither
        Assert.True(cards[1].GetProperty("isViewers").GetBoolean());
        Assert.False(cards[1].GetProperty("isHeadquarters").GetBoolean());
        Assert.Equal(["Liam O’Connor", "Giulia Romano"], cards[1].GetProperty("teammates").EnumerateArray().Select(t => t.GetProperty("name").GetString()));
        Assert.False(cards[2].GetProperty("isViewers").GetBoolean());
        Assert.False(cards[2].GetProperty("isHeadquarters").GetBoolean());
    }

    [Fact]
    public async Task No_teammate_on_a_card_carries_a_postal_code_an_email_or_a_position()
    {
        // Given Liam, who made Southwind from M5V 2T6 with his work email, works from its Toronto office
        await using var api = new MondinoApi();
        using var client = api.CreateSecureClient();
        var liam = await api.MakeTeamAsync(client);
        var offices = await api.AddOfficesAsync(liam.TeamId, Toronto);
        await api.WorkFromAsync(liam.TeammateId, offices[0]);

        // When the offices are read
        using var request = liam.Request(HttpMethod.Get, $"/api/teams/{liam.TeamId}/offices");
        using var response = await client.SendAsync(request);
        var body = await response.Content.ReadAsStringAsync();

        // Then the answer holds no postal code, no email and no position
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Contains("Liam O’Connor", body, StringComparison.Ordinal);
        foreach (var secret in new[] { "M5V 2T6", "liam@southwind.co", "southwind.co", "postalCode", "email", "latitude", "longitude", "43.65", "-79.38" })
        {
            Assert.DoesNotContain(secret, body, StringComparison.OrdinalIgnoreCase);
        }
    }

    [Fact]
    public async Task A_team_with_no_office_reads_none_and_an_office_no_one_works_from_has_no_teammates()
    {
        // Given Southwind, with no office
        await using var api = new MondinoApi();
        using var client = api.CreateSecureClient();
        var liam = await api.MakeTeamAsync(client);

        // When its offices are read, before and after Rome is added with no one working from it
        using var before = liam.Request(HttpMethod.Get, $"/api/teams/{liam.TeamId}/offices");
        using var none = await client.SendAsync(before);
        using var noneBody = JsonDocument.Parse(await none.Content.ReadAsStringAsync());
        await api.AddOfficesAsync(liam.TeamId, Rome);
        using var after = liam.Request(HttpMethod.Get, $"/api/teams/{liam.TeamId}/offices");
        using var one = await client.SendAsync(after);
        using var oneBody = JsonDocument.Parse(await one.Content.ReadAsStringAsync());

        // Then there are none at first, and then Rome, with no teammate, and no one in an office
        Assert.Equal(0, noneBody.RootElement.GetProperty("offices").GetArrayLength());
        Assert.Equal(0, noneBody.RootElement.GetProperty("inOfficeCount").GetInt32());
        var rome = Assert.Single(oneBody.RootElement.GetProperty("offices").EnumerateArray());
        Assert.Equal("Rome", rome.GetProperty("name").GetString());
        Assert.Equal(0, rome.GetProperty("teammates").GetArrayLength());
        Assert.Equal(0, oneBody.RootElement.GetProperty("inOfficeCount").GetInt32());
    }

    [Fact]
    public async Task Offices_are_refused_with_401_without_a_session_and_404_for_another_team()
    {
        // Given Southwind with its Toronto office, Liam who made it, and Sofia in Northwind
        await using var api = new MondinoApi();
        await api.SeedAsync();
        using var client = api.CreateSecureClient();
        var liam = await api.MakeTeamAsync(client);
        await api.AddOfficesAsync(liam.TeamId, Toronto);
        var sofia = await api.JoinNorthwindAsync(client);

        // When a browser with no session asks for Southwind's offices, and Sofia asks for them too
        using var anonymous = await client.GetAsync($"/api/teams/{liam.TeamId}/offices");
        using var other = sofia.Request(HttpMethod.Get, $"/api/teams/{liam.TeamId}/offices");
        using var refused = await client.SendAsync(other);

        // Then the first is refused with 401 and the second with 404 team_not_found, neither with an office
        var anonymousBody = await anonymous.Content.ReadAsStringAsync();
        var refusedBody = await refused.Content.ReadAsStringAsync();
        Assert.Equal(HttpStatusCode.Unauthorized, anonymous.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, refused.StatusCode);
        Assert.Equal("team_not_found", JsonDocument.Parse(refusedBody).RootElement.GetProperty("code").GetString());
        Assert.DoesNotContain("Wellington", anonymousBody, StringComparison.Ordinal);
        Assert.DoesNotContain("Wellington", refusedBody, StringComparison.Ordinal);
    }
}
