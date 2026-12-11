using System.Globalization;
using System.Net;
using System.Text;
using System.Text.Json;

namespace Mondino.Tests.Support;

/// <summary>
/// The outside weather service (Open-Meteo, docs/adr/0015) at the HTTP boundary, answering as the
/// test tells it: a reading for a latitude and longitude as they are sent ("45.46"), one reading
/// for everywhere else, an error, no answer until the call is cancelled, or no answer until the
/// test releases it. Each answer carries the weather now and five days ahead, in the city's own
/// time (<c>timezone=auto</c>): a city's own sky as the test gives it, or the reading's, with no
/// daily part when <see cref="OmitsDays"/> is set. It records every request it was sent.
/// </summary>
public sealed class FakeOpenMeteo : HttpMessageHandler
{
    private readonly Dictionary<string, (double Temperature, int Code, double Wind)> readings = [];
    private readonly List<HttpRequestMessage> requests = [];
    private readonly Dictionary<string, OpenMeteoSky> skies = [];
    private (double Temperature, int Code, double Wind) everywhere = (20, 3, 5);

    /// <summary>Whether every answer leaves out the daily part, as a source short of its forecast would.</summary>
    public bool OmitsDays { get; set; }

    public SourceBehaviour Behaviour { get; set; } = SourceBehaviour.Answers;

    private readonly TaskCompletionSource released = new(TaskCreationOptions.RunContinuationsAsynchronously);

    /// <summary>Lets every call held by <see cref="SourceBehaviour.Stalls"/> answer.</summary>
    public void Release() => released.TrySetResult();

    public IReadOnlyList<HttpRequestMessage> Requests
    {
        get
        {
            lock (requests)
            {
                return [.. requests];
            }
        }
    }

    /// <summary>The source reports <paramref name="temperature"/> °C, WMO code <paramref name="code"/> and <paramref name="wind"/> km/h there.</summary>
    public void Reports(string latitude, string longitude, double temperature, int code, double wind = 5) =>
        readings[$"{latitude} {longitude}"] = (temperature, code, wind);

    /// <summary>The source reports this sky there: the weather now in full, and five days ahead.</summary>
    public void ReportsSky(string latitude, string longitude, OpenMeteoSky sky) => skies[$"{latitude} {longitude}"] = sky;

    public void ReportsEverywhere(double temperature, int code, double wind = 5) => everywhere = (temperature, code, wind);

    /// <summary>Completes when at least <paramref name="count"/> requests have arrived, or fails naming how many did.</summary>
    public async Task WaitForRequestsAsync(int count)
    {
        var deadline = DateTime.UtcNow.AddSeconds(10);
        while (Requests.Count < count)
        {
            if (DateTime.UtcNow > deadline)
            {
                throw new TimeoutException($"The weather source had {Requests.Count} requests, not {count}.");
            }

            await Task.Yield();
        }
    }

    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
        lock (requests)
        {
            requests.Add(request);
        }

        switch (Behaviour)
        {
            case SourceBehaviour.Hangs:
                // Waits for the caller to give up; never a sleep.
                await Task.Delay(Timeout.Infinite, cancellationToken);
                throw new OperationCanceledException(cancellationToken);
            case SourceBehaviour.Fails:
                return new HttpResponseMessage(HttpStatusCode.InternalServerError);
            case SourceBehaviour.Stalls:
                await released.Task.WaitAsync(cancellationToken);
                break;
        }

        var query = System.Web.HttpUtility.ParseQueryString(request.RequestUri!.Query);
        var place = $"{query["latitude"]} {query["longitude"]}";
        var reading = readings.TryGetValue(place, out var found) ? found : everywhere;
        var sky = skies.TryGetValue(place, out var given)
            ? given
            : OpenMeteoSky.Of(reading.Temperature, reading.Code, reading.Wind);
        var local = new DateTime(2025, 10, 27, 14, 0, 0).AddSeconds(sky.UtcOffsetSeconds);
        var body = new
        {
            latitude = double.Parse(query["latitude"]!, CultureInfo.InvariantCulture),
            longitude = double.Parse(query["longitude"]!, CultureInfo.InvariantCulture),
            utc_offset_seconds = sky.UtcOffsetSeconds,
            current = new
            {
                time = local.ToString("yyyy-MM-dd'T'HH:mm", CultureInfo.InvariantCulture),
                interval = 900,
                temperature_2m = sky.Temperature,
                apparent_temperature = sky.FeelsLike,
                relative_humidity_2m = sky.Humidity,
                weather_code = sky.Code,
                wind_speed_10m = sky.Wind,
            },
            daily = OmitsDays
                ? null
                : new
                {
                    time = sky.Days.Select((_, i) => local.Date.AddDays(i).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)).ToArray(),
                    weather_code = sky.Days.Select(day => day.Code).ToArray(),
                    temperature_2m_max = sky.Days.Select(day => day.High).ToArray(),
                    temperature_2m_min = sky.Days.Select(day => day.Low).ToArray(),
                    wind_speed_10m_max = sky.Days.Select(day => day.Wind).ToArray(),
                    sunrise = sky.Days.Select((_, i) => $"{local.Date.AddDays(i):yyyy-MM-dd}T{sky.Sunrise}").ToArray(),
                    sunset = sky.Days.Select((_, i) => $"{local.Date.AddDays(i):yyyy-MM-dd}T{sky.Sunset}").ToArray(),
                },
        };
        return new HttpResponseMessage(HttpStatusCode.OK)
        {
            Content = new StringContent(JsonSerializer.Serialize(body), Encoding.UTF8, "application/json"),
        };
    }
}

/// <summary>A city's sky as Open-Meteo gives it: the weather now in full, sunrise and sunset, and the days ahead.</summary>
public sealed record OpenMeteoSky(
    double Temperature,
    double FeelsLike,
    int Humidity,
    int Code,
    double Wind,
    string Sunrise,
    string Sunset,
    IReadOnlyList<OpenMeteoDay> Days,
    int UtcOffsetSeconds = 0)
{
    /// <summary>A plain sky from a reading: feeling as it is, 70% humidity, five days like today.</summary>
    public static OpenMeteoSky Of(double temperature, int code, double wind) =>
        new(temperature, temperature, 70, code, wind, "07:00", "18:00",
            Enumerable.Repeat(new OpenMeteoDay(code, temperature + 2, temperature - 2, wind), 5).ToList());
}

/// <summary>A day ahead as Open-Meteo gives it: its WMO code, its high and low in °C, and its strongest wind in km/h.</summary>
public sealed record OpenMeteoDay(int Code, double High, double Low, double Wind);
