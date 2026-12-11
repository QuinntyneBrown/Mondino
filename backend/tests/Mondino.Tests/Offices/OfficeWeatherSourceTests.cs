// Acceptance Test
// Traces to: L2-060, L2-064, L2-049, L2-050
// Description: An office's weather comes from the same Open-Meteo call as a pin's: one request per
// city for the weather now and five days ahead, carrying the rounded position and nothing else,
// cached once, so a pin and an office in one city make one call; a failing source with nothing
// cached leaves the office Unavailable and the read succeeds

using System.Net;
using System.Text.Json;
using Mondino.Tests.Support;
using static Mondino.Tests.Support.Offices;

namespace Mondino.Tests.Offices;

public sealed class OfficeWeatherSourceTests
{
    /// <summary>Toronto as L2-060 criterion 1 and pages/offices/default give it, 4 hours behind UTC.</summary>
    private static readonly OpenMeteoSky TorontoSky = new(
        Temperature: 7,
        FeelsLike: 3,
        Humidity: 86,
        Code: 61,
        Wind: 24,
        Sunrise: "07:52",
        Sunset: "18:12",
        [new(63, 9, 4, 20), new(3, 8, 2, 15), new(2, 11, 3, 12), new(0, 12, 6, 10), new(3, 7, 1, 45)],
        UtcOffsetSeconds: -4 * 3600);

    [Fact]
    public async Task An_offices_weather_is_asked_for_its_citys_rounded_position_and_nothing_else()
    {
        // Given Southwind works from Toronto, at 200 Wellington St W, and the source reports Toronto's sky
        await using var api = new MondinoApi { UsesWeatherSource = true };
        api.OpenMeteo.ReportsSky("43.65", "-79.38", TorontoSky);
        using var client = api.CreateSecureClient();
        var liam = await api.MakeTeamAsync(client);
        await api.AddOfficesAsync(liam.TeamId, Toronto);
        api.Time.Advance(TimeSpan.FromMinutes(15));
        var before = api.OpenMeteo.Requests.Count;

        // When Liam reads Southwind's offices
        using var response = await OfficesAsync(client, liam);

        // Then the source was asked once, for the weather now and five days ahead at the rounded
        // position, in the city's own time, and nothing else: no address, no office name, no team
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var request = Assert.Single(api.OpenMeteo.Requests.Skip(before));
        Assert.Equal(
            "https://api.open-meteo.com/v1/forecast?latitude=43.65&longitude=-79.38"
            + "&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m"
            + "&daily=weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,sunrise,sunset"
            + "&forecast_days=5&timezone=auto",
            request.RequestUri!.ToString());
        Assert.DoesNotContain(request.Headers, header => header.Key is "Cookie" or "Authorization");
        var address = Uri.UnescapeDataString(request.RequestUri!.ToString());
        foreach (var secret in new[] { "Wellington", "M5V", "Toronto", "Southwind", "Liam", liam.TeamId.ToString() })
        {
            Assert.DoesNotContain(secret, address, StringComparison.OrdinalIgnoreCase);
        }
    }

    [Fact]
    public async Task The_sources_answer_is_the_offices_weather_now_sunrise_sunset_and_five_days_in_its_own_time()
    {
        // Given the source reports Toronto's rain, 7 °C feeling like 3 °C, 24 km/h and 86%, at
        // 10:00 there, and five days ahead, the last dry and windy
        await using var api = new MondinoApi { UsesWeatherSource = true };
        api.OpenMeteo.ReportsSky("43.65", "-79.38", TorontoSky);
        using var client = api.CreateSecureClient();
        var liam = await api.MakeTeamAsync(client);
        await api.AddOfficesAsync(liam.TeamId, Toronto);

        // When Liam reads Southwind's offices
        using var response = await OfficesAsync(client, liam);
        using var body = JsonDocument.Parse(await response.Content.ReadAsStringAsync());

        // Then Toronto's forecast is the source's, observed at 14:00 UTC, with sunrise and sunset in its own time
        var toronto = Assert.Single(body.RootElement.GetProperty("offices").EnumerateArray());
        Assert.Equal("Available", toronto.GetProperty("forecastState").GetString());
        var forecast = toronto.GetProperty("forecast");
        var now = forecast.GetProperty("now");
        Assert.Equal(7, now.GetProperty("temperatureC").GetDouble());
        Assert.Equal("rain", now.GetProperty("condition").GetString());
        Assert.Equal(DateTimeOffset.Parse("2025-10-27T14:00:00Z", System.Globalization.CultureInfo.InvariantCulture), now.GetProperty("observedAt").GetDateTimeOffset());
        Assert.Equal(3, forecast.GetProperty("feelsLikeC").GetDouble());
        Assert.Equal(24, forecast.GetProperty("windKmh").GetDouble());
        Assert.Equal(86, forecast.GetProperty("humidityPercent").GetInt32());
        Assert.Equal("07:52", forecast.GetProperty("sunrise").GetString());
        Assert.Equal("18:12", forecast.GetProperty("sunset").GetString());

        // And its five days are Toronto's, each code mapped as a pin's is: a dry day of 45 km/h is windy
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
    public async Task A_pin_and_an_office_in_one_city_make_one_weather_call_whichever_is_read_first()
    {
        // Given Liam's pin and Southwind's office are both in Toronto, and the weather read when
        // Southwind was made is no longer fresh
        await using var api = new MondinoApi { UsesWeatherSource = true };
        using var client = api.CreateSecureClient();
        var liam = await api.MakeTeamAsync(client);
        await api.AddOfficesAsync(liam.TeamId, Toronto);
        api.Time.Advance(TimeSpan.FromMinutes(15));
        var before = api.OpenMeteo.Requests.Count;

        // When Liam reads the pins and then the offices
        using var pins = liam.Request(HttpMethod.Get, $"/api/teams/{liam.TeamId}/pins");
        using var pinsResponse = await client.SendAsync(pins);
        using var offices = await OfficesAsync(client, liam);

        // Then one call served both, and the pin's weather and the office's are the same reading
        Assert.Equal(HttpStatusCode.OK, pinsResponse.StatusCode);
        Assert.Equal(before + 1, api.OpenMeteo.Requests.Count);
        using var officesBody = JsonDocument.Parse(await offices.Content.ReadAsStringAsync());
        Assert.Equal("Available", officesBody.RootElement.GetProperty("offices")[0].GetProperty("forecastState").GetString());

        // And 15 minutes on, the offices read first and then the pins make one call too
        api.Time.Advance(TimeSpan.FromMinutes(15));
        using var officesAgain = await OfficesAsync(client, liam);
        using var pinsAgain = liam.Request(HttpMethod.Get, $"/api/teams/{liam.TeamId}/pins");
        using var pinsAgainResponse = await client.SendAsync(pinsAgain);
        Assert.Equal(HttpStatusCode.OK, pinsAgainResponse.StatusCode);
        Assert.Equal(before + 2, api.OpenMeteo.Requests.Count);
    }

    [Fact]
    public async Task A_failing_source_with_nothing_cached_leaves_the_office_unavailable_and_the_read_succeeds()
    {
        // Given Southwind works from Toronto, and the weather source is failing with nothing cached for it
        await using var api = new MondinoApi { UsesWeatherSource = true };
        api.OpenMeteo.Behaviour = SourceBehaviour.Fails;
        using var client = api.CreateSecureClient();
        var liam = await api.MakeTeamAsync(client);
        await api.AddOfficesAsync(liam.TeamId, Toronto);

        // When Liam reads Southwind's offices
        using var response = await OfficesAsync(client, liam);

        // Then the read succeeds, Toronto's forecast is unavailable, and its time zone and hours are there
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        using var body = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var toronto = Assert.Single(body.RootElement.GetProperty("offices").EnumerateArray());
        Assert.Equal("Unavailable", toronto.GetProperty("forecastState").GetString());
        Assert.Equal(JsonValueKind.Null, toronto.GetProperty("forecast").ValueKind);
        Assert.Equal("America/Toronto", toronto.GetProperty("city").GetProperty("timeZoneId").GetString());
        Assert.Equal("17:30", toronto.GetProperty("closesAt").GetString());
    }

    [Fact]
    public async Task An_answer_without_the_days_ahead_leaves_the_office_unavailable_and_the_pin_its_weather()
    {
        // Given the source answers Toronto's weather now and leaves out the days ahead
        await using var api = new MondinoApi { UsesWeatherSource = true };
        api.OpenMeteo.OmitsDays = true;
        api.OpenMeteo.Reports("43.65", "-79.38", 7, 61);
        using var client = api.CreateSecureClient();
        var liam = await api.MakeTeamAsync(client);
        await api.AddOfficesAsync(liam.TeamId, Toronto);

        // When Liam reads the offices and the pins
        using var offices = await OfficesAsync(client, liam);
        using var pins = liam.Request(HttpMethod.Get, $"/api/teams/{liam.TeamId}/pins");
        using var pinsResponse = await client.SendAsync(pins);

        // Then the office's forecast is unavailable, and Liam's pin has its weather now
        using var officesBody = JsonDocument.Parse(await offices.Content.ReadAsStringAsync());
        Assert.Equal("Unavailable", officesBody.RootElement.GetProperty("offices")[0].GetProperty("forecastState").GetString());
        using var pinsBody = JsonDocument.Parse(await pinsResponse.Content.ReadAsStringAsync());
        var pin = pinsBody.RootElement.GetProperty("pins")[0];
        Assert.Equal("Available", pin.GetProperty("weatherState").GetString());
        Assert.Equal("rain", pin.GetProperty("weather").GetProperty("condition").GetString());
    }

    private static Task<HttpResponseMessage> OfficesAsync(HttpClient client, Session teammate)
    {
        using var request = teammate.Request(HttpMethod.Get, $"/api/teams/{teammate.TeamId}/offices");
        return client.SendAsync(request);
    }
}
