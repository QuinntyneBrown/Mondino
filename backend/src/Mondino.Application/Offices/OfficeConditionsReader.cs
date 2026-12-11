using Mondino.Application.Teams;
using Mondino.Domain.Offices;
using Mondino.Domain.Teams;

namespace Mondino.Application.Offices;

/// <summary>
/// The sky over each office (L2-060): the weather source is asked once per distinct city, by its
/// position rounded to two decimal places and nothing else (L2-064), all cities at once, through
/// the same cache as a pin's, so a pin and an office in one city make one call (docs/adr/0032). A
/// city the source has nothing for is <see cref="ForecastState.Unavailable"/>, and the read goes on
/// (L2-049). Its closures join with journey 35.
/// </summary>
public sealed class OfficeConditionsReader(IOfficeForecastSource forecasts)
{
    /// <summary>The forecast at each of the positions, keyed by the rounded position.</summary>
    public async Task<IReadOnlyDictionary<Position, OfficeForecast?>> ForecastsAtAsync(
        IEnumerable<(double Latitude, double Longitude)> cities, CancellationToken cancellationToken)
    {
        var places = cities.Select(city => WeatherPlaces.Of(city.Latitude, city.Longitude)).Distinct().ToList();
        var readings = await Task.WhenAll(places.Select(place => forecasts.GetForecastAsync(place, cancellationToken)));
        return places.Zip(readings).ToDictionary(pair => pair.First, pair => pair.Second);
    }

    /// <summary>An office's forecast as its card is given it, and whether it is there.</summary>
    public static (ForecastState State, OfficeForecastDto? Forecast) Of(
        IReadOnlyDictionary<Position, OfficeForecast?> forecasts, double latitude, double longitude)
    {
        var forecast = OfficeForecastDto.From(forecasts.GetValueOrDefault(WeatherPlaces.Of(latitude, longitude)));
        return (forecast is null ? ForecastState.Unavailable : ForecastState.Available, forecast);
    }
}
