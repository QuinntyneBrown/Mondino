using Mondino.Domain.Offices;

namespace Mondino.Domain.Teams;

/// <summary>
/// One answer of the weather source for a city, which a pin and an office there share
/// (docs/adr/0032): the weather now, and the office's forecast, or none when the source gave no
/// days ahead.
/// </summary>
public sealed record CityWeather(Weather Now, OfficeForecast? Forecast);
