// Acceptance Test
// Traces to: L2-060, L2-049
// Description: Each office carries the weather in its city now and five days ahead, read once per
// city; a source with nothing for a city answers Unavailable and the read still succeeds

using System.Net;
using System.Text.Json;
using Mondino.Domain.Offices;
using Mondino.Domain.Teams;
using Mondino.Tests.Support;
using static Mondino.Tests.Support.Offices;
using Reading = Mondino.Domain.Teams.Weather;

namespace Mondino.Tests.Offices;

public sealed class OfficeWeatherTests
{
    /// <summary>Toronto's sky as L2-060 criterion 1 gives it, and its five days as pages/offices/default draws them.</summary>
    private static readonly OfficeForecast TorontoSky = new(
        new Reading(7, WeatherCondition.Rain, MondinoApi.Now),
        FeelsLikeC: 3,
        WindKmh: 24,
        HumidityPercent: 86,
        Sunrise: new TimeOnly(7, 52),
        Sunset: new TimeOnly(18, 12),
        [
            new(new DateOnly(2025, 10, 27), WeatherCondition.Rain, 9, 4),
            new(new DateOnly(2025, 10, 28), WeatherCondition.Cloudy, 8, 2),
            new(new DateOnly(2025, 10, 29), WeatherCondition.PartlyCloudy, 11, 3),
            new(new DateOnly(2025, 10, 30), WeatherCondition.Clear, 12, 6),
            new(new DateOnly(2025, 10, 31), WeatherCondition.Wind, 7, 1),
        ]);

    [Fact]
    public async Task Each_office_carries_its_citys_weather_now_and_five_days_ahead()
    {
        // Given Southwind works from Toronto, and the weather source reports rain, 7 °C, feeling
        // like 3 °C, wind of 24 km/h and 86% humidity there, with sunrise at 07:52 and sunset at 18:12
        await using var api = new MondinoApi();
        using var client = api.CreateSecureClient();
        var liam = await api.MakeTeamAsync(client);
        await api.AddOfficesAsync(liam.TeamId, Toronto);
        api.Weather.ReportsForecast(KnownCities.Toronto.Latitude, KnownCities.Toronto.Longitude, TorontoSky);

        // When Liam reads Southwind's offices
        using var request = liam.Request(HttpMethod.Get, $"/api/teams/{liam.TeamId}/offices");
        using var response = await client.SendAsync(request);

        // Then Toronto's forecast is available, in °C and km/h, with sunrise and sunset in its own time
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        using var body = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var toronto = Assert.Single(body.RootElement.GetProperty("offices").EnumerateArray());
        Assert.Equal("Available", toronto.GetProperty("forecastState").GetString());
        var forecast = toronto.GetProperty("forecast");
        Assert.Equal(7, forecast.GetProperty("now").GetProperty("temperatureC").GetDouble());
        Assert.Equal("rain", forecast.GetProperty("now").GetProperty("condition").GetString());
        Assert.Equal(3, forecast.GetProperty("feelsLikeC").GetDouble());
        Assert.Equal(24, forecast.GetProperty("windKmh").GetDouble());
        Assert.Equal(86, forecast.GetProperty("humidityPercent").GetInt32());
        Assert.Equal("07:52", forecast.GetProperty("sunrise").GetString());
        Assert.Equal("18:12", forecast.GetProperty("sunset").GetString());

        // And its five days are today and the next four, each with its condition, high and low
        var days = forecast.GetProperty("days").EnumerateArray().ToList();
        Assert.Equal(
            ["2025-10-27", "2025-10-28", "2025-10-29", "2025-10-30", "2025-10-31"],
            days.Select(day => day.GetProperty("date").GetString()));
        Assert.Equal(
            ["rain", "cloudy", "partly-cloudy", "clear", "wind"],
            days.Select(day => day.GetProperty("condition").GetString()));
        Assert.Equal([9, 8, 11, 12, 7], days.Select(day => day.GetProperty("highC").GetDouble()));
        Assert.Equal([4, 2, 3, 6, 1], days.Select(day => day.GetProperty("lowC").GetDouble()));
    }

    [Fact]
    public async Task An_office_whose_city_has_no_weather_is_unavailable_and_the_read_still_succeeds()
    {
        // Given Southwind works from Toronto and Milan, and the weather source has nothing for Milan
        await using var api = new MondinoApi();
        using var client = api.CreateSecureClient();
        var liam = await api.MakeTeamAsync(client);
        await api.AddOfficesAsync(liam.TeamId, Toronto, Milan);
        api.Weather.ReportsForecast(KnownCities.Toronto.Latitude, KnownCities.Toronto.Longitude, TorontoSky);

        // When Liam reads Southwind's offices
        using var request = liam.Request(HttpMethod.Get, $"/api/teams/{liam.TeamId}/offices");
        using var response = await client.SendAsync(request);

        // Then the read succeeds: Toronto's forecast is available, and Milan's is unavailable, with none
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        using var body = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var cards = body.RootElement.GetProperty("offices").EnumerateArray().ToList();
        Assert.Equal("Available", cards[0].GetProperty("forecastState").GetString());
        Assert.Equal("Unavailable", cards[1].GetProperty("forecastState").GetString());
        Assert.Equal(JsonValueKind.Null, cards[1].GetProperty("forecast").ValueKind);

        // And Milan's time zone and hours are there as ever
        Assert.Equal("Europe/Rome", cards[1].GetProperty("city").GetProperty("timeZoneId").GetString());
        Assert.Equal("09:00", cards[1].GetProperty("opensAt").GetString());
    }

    [Fact]
    public async Task Two_offices_in_one_city_ask_the_weather_source_once_for_a_position_and_nothing_else()
    {
        // Given Southwind works from two offices in Toronto and one in Milan
        await using var api = new MondinoApi();
        using var client = api.CreateSecureClient();
        var liam = await api.MakeTeamAsync(client);
        await api.AddOfficesAsync(liam.TeamId, Toronto, Toronto with { Name = "Toronto East", IsHeadquarters = false }, Milan);
        var before = api.Weather.Asked.Count;

        // When Liam reads Southwind's offices
        using var request = liam.Request(HttpMethod.Get, $"/api/teams/{liam.TeamId}/offices");
        using var response = await client.SendAsync(request);

        // Then the weather source was asked once for Toronto and once for Milan, by rounded position
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var asked = api.Weather.Asked.Skip(before).ToList();
        Assert.Equal(
            [new Position(43.65, -79.38), new Position(45.46, 9.19)],
            asked.OrderBy(position => position.Latitude));
    }
}
