using System.Globalization;
using System.Text.Json.Serialization;
using Mondino.Application.Teams;
using Mondino.Domain.Offices;
using Mondino.Domain.Teams;

namespace Mondino.Application.Offices;

/// <summary>
/// The weather source for an office (L2-060): the same Open-Meteo call and cache as a pin's, one
/// per city (docs/adr/0032). It is given a position and nothing about the office, its team or its
/// teammates (L2-064), and answers the weather now and five days ahead there, or null when it has
/// none.
/// </summary>
public interface IOfficeForecastSource
{
    Task<OfficeForecast?> GetForecastAsync(Position position, CancellationToken cancellationToken);
}

/// <summary>Whether an office's forecast is there or could not be had. <c>Pending</c> joins with journey 37.</summary>
[JsonConverter(typeof(JsonStringEnumConverter<ForecastState>))]
public enum ForecastState
{
    Available,
    Unavailable,
}

/// <summary>
/// An office's weather now and five days ahead, in °C and km/h only: how it feels, the wind, the
/// humidity, and sunrise and sunset in the city's own time, <c>"07:52"</c>.
/// </summary>
public sealed record OfficeForecastDto(
    WeatherDto Now,
    double FeelsLikeC,
    double WindKmh,
    int HumidityPercent,
    string Sunrise,
    string Sunset,
    IReadOnlyList<ForecastDayDto> Days)
{
    public static OfficeForecastDto? From(OfficeForecast? forecast) =>
        forecast is null
            ? null
            : new(
                WeatherDto.From(forecast.Now)!,
                forecast.FeelsLikeC,
                forecast.WindKmh,
                forecast.HumidityPercent,
                Clock(forecast.Sunrise),
                Clock(forecast.Sunset),
                forecast.Days.Select(day => new ForecastDayDto(
                    day.Date.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
                    WeatherDto.NameOf(day.Condition),
                    day.HighC,
                    day.LowC)).ToList());

    private static string Clock(TimeOnly time) => time.ToString("HH:mm", CultureInfo.InvariantCulture);
}

/// <summary>A day of an office's forecast: its date in the city, <c>"2025-10-28"</c>, its condition as the web app names it, its high and low in °C.</summary>
public sealed record ForecastDayDto(string Date, string Condition, double HighC, double LowC);
