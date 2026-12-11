using System.Globalization;
using System.Net.Http.Json;
using System.Text.Json.Serialization;
using Microsoft.Extensions.Options;
using Mondino.Application.Teams;
using Mondino.Domain.Offices;
using Mondino.Domain.Teams;

namespace Mondino.Infrastructure.WeatherSource;

/// <summary>
/// The weather source: Open-Meteo's forecast API (docs/adr/0015, docs/adr/0032). It is given a
/// position, rounded to two decimal places, and nothing else about a teammate or an office (L2-050,
/// L2-064), and asked in one request for the weather now (the temperature, how it feels, the
/// humidity, the WMO weather code and the wind) and five days ahead (each day's code, high, low and
/// strongest wind, and its sunrise and sunset), with <c>timezone=auto</c> so the dates and times are
/// the city's own. <see cref="WeatherConditionMapper"/> turns each code into one of the eight
/// conditions. No answer, an error, a status other than 200 or an answer without a temperature or a
/// code is no weather; an answer whose days ahead are missing or short is the weather now with no
/// forecast.
/// </summary>
internal sealed class OpenMeteoWeatherSource(IHttpClientFactory clients, IOptions<WeatherSourceOptions> options)
{
    public const string ClientName = "weather-source";

    public async Task<CityWeather?> GetAsync(Position position, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(position);
        var place = WeatherPlaces.Of(position.Latitude, position.Longitude);
        var key = options.Value.ApiKey;
        var address = new Uri(
            options.Value.BaseAddress,
            "v1/forecast"
            + $"?latitude={place.Latitude.ToString(CultureInfo.InvariantCulture)}"
            + $"&longitude={place.Longitude.ToString(CultureInfo.InvariantCulture)}"
            + "&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m"
            + "&daily=weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,sunrise,sunset"
            + $"&forecast_days={OfficeForecast.DayCount}&timezone=auto"
            + (string.IsNullOrWhiteSpace(key) ? string.Empty : $"&apikey={Uri.EscapeDataString(key)}"));

        Answer? answer;
        try
        {
            using var response = await clients.CreateClient(ClientName).GetAsync(address, cancellationToken);
            if (!response.IsSuccessStatusCode)
            {
                return null;
            }

            answer = await response.Content.ReadFromJsonAsync<Answer>(cancellationToken);
        }
        catch (Exception exception) when (exception is HttpRequestException or System.Text.Json.JsonException
                                              or NotSupportedException)
        {
            return null;
        }

        var current = answer?.Current;
        if (current?.Temperature is not { } temperature || current.WeatherCode is not { } code)
        {
            return null;
        }

        // The current time is the city's own; less its offset from UTC, it is when it was observed.
        var offset = TimeSpan.FromSeconds(answer!.UtcOffsetSeconds ?? 0);
        var observedAt = DateTime.TryParse(current.Time, CultureInfo.InvariantCulture, DateTimeStyles.None, out var local)
            ? new DateTimeOffset(DateTime.SpecifyKind(local, DateTimeKind.Unspecified), offset).ToUniversalTime()
            : DateTimeOffset.MinValue;
        var now = new Weather(temperature, WeatherConditionMapper.Map(code, current.WindSpeed ?? 0), observedAt);
        return new CityWeather(now, ForecastOf(now, current, answer.Daily));
    }

    /// <summary>The office's forecast, or none when any part of it is missing.</summary>
    private static OfficeForecast? ForecastOf(Weather now, Current current, Daily? daily)
    {
        const int count = OfficeForecast.DayCount;
        if (current.FeelsLike is not { } feelsLike || current.Humidity is not { } humidity || daily is null
            || !Full(daily.Time) || !Full(daily.WeatherCode) || !Full(daily.High) || !Full(daily.Low)
            || !Full(daily.Sunrise) || !Full(daily.Sunset)
            || !TryTimeOf(daily.Sunrise![0], out var sunrise) || !TryTimeOf(daily.Sunset![0], out var sunset))
        {
            return null;
        }

        var days = new List<ForecastDay>(count);
        for (var i = 0; i < count; i++)
        {
            if (!DateOnly.TryParseExact(daily.Time![i], "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var date))
            {
                return null;
            }

            var wind = daily.WindMax is { Count: > 0 } winds && i < winds.Count ? winds[i] ?? 0 : 0;
            days.Add(new ForecastDay(date, WeatherConditionMapper.Map(daily.WeatherCode![i]!.Value, wind), daily.High![i]!.Value, daily.Low![i]!.Value));
        }

        return new OfficeForecast(now, feelsLike, current.WindSpeed ?? 0, (int)Math.Round(humidity), sunrise, sunset, days);

        static bool Full<T>(IReadOnlyList<T>? values) =>
            values is { Count: >= count } && values.Take(count).All(value => value is not null);
    }

    /// <summary>The time of day in "2025-10-27T07:52".</summary>
    private static bool TryTimeOf(string? value, out TimeOnly time)
    {
        time = default;
        if (!DateTime.TryParse(value, CultureInfo.InvariantCulture, DateTimeStyles.None, out var moment))
        {
            return false;
        }

        time = TimeOnly.FromDateTime(moment);
        return true;
    }

    private sealed record Answer(
        [property: JsonPropertyName("utc_offset_seconds")] int? UtcOffsetSeconds,
        [property: JsonPropertyName("current")] Current? Current,
        [property: JsonPropertyName("daily")] Daily? Daily);

    private sealed record Current(
        [property: JsonPropertyName("time")] string? Time,
        [property: JsonPropertyName("temperature_2m")] double? Temperature,
        [property: JsonPropertyName("apparent_temperature")] double? FeelsLike,
        [property: JsonPropertyName("relative_humidity_2m")] double? Humidity,
        [property: JsonPropertyName("weather_code")] int? WeatherCode,
        [property: JsonPropertyName("wind_speed_10m")] double? WindSpeed);

    private sealed record Daily(
        [property: JsonPropertyName("time")] IReadOnlyList<string?>? Time,
        [property: JsonPropertyName("weather_code")] IReadOnlyList<int?>? WeatherCode,
        [property: JsonPropertyName("temperature_2m_max")] IReadOnlyList<double?>? High,
        [property: JsonPropertyName("temperature_2m_min")] IReadOnlyList<double?>? Low,
        [property: JsonPropertyName("wind_speed_10m_max")] IReadOnlyList<double?>? WindMax,
        [property: JsonPropertyName("sunrise")] IReadOnlyList<string?>? Sunrise,
        [property: JsonPropertyName("sunset")] IReadOnlyList<string?>? Sunset);
}
