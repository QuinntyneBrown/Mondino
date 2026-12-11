using Mondino.Domain.Teams;

namespace Mondino.Domain.Offices;

/// <summary>
/// The weather in an office's city now and the days ahead (L2-060): the weather now, how it feels
/// and the wind, in °C and km/h only, since °F and mph are a matter of display (L2-019), the
/// humidity, sunrise and sunset in the city's own time, and five days from today there.
/// </summary>
public sealed record OfficeForecast(
    Weather Now,
    double FeelsLikeC,
    double WindKmh,
    int HumidityPercent,
    TimeOnly Sunrise,
    TimeOnly Sunset,
    IReadOnlyList<ForecastDay> Days)
{
    /// <summary>How many days a forecast gives: today and the next four.</summary>
    public const int DayCount = 5;
}

/// <summary>One day of an office's forecast: its date in the city, its condition, its high and its low in °C.</summary>
public sealed record ForecastDay(DateOnly Date, WeatherCondition Condition, double HighC, double LowC);
