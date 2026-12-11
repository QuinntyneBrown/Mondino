using System.Globalization;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Mondino.Application.Errors;
using Mondino.Application.Persistence;
using Mondino.Application.Teammates;
using Mondino.Domain.Teams;

namespace Mondino.Application.Offices;

/// <summary>The team's offices (view-offices, L2-058). Only a teammate of the team may ask (L2-043, L2-063).</summary>
public sealed record GetOfficesQuery(Guid TeamId) : IRequest<OfficesDto>, ITeamScopedRequest;

/// <summary>The team's offices in the order they were added, and how many teammates work from one of them.</summary>
public sealed record OfficesDto(IReadOnlyList<OfficeDto> Offices, int InOfficeCount);

/// <summary>
/// An office as its team sees it: who and where. Its street address is shown to its team and sent
/// to no outside source (L2-064); its hours are in its own time, <c>"09:00"</c>; it carries its
/// city's time zone and no local time or status, which the browser works out (L2-059), from these
/// and its closures. Its forecast is the weather in its city now and five days ahead, or null with
/// <see cref="ForecastState.Unavailable"/> when the source has none (L2-060); its closures are
/// answered empty until the calendars fill them with journey 35.
/// </summary>
public sealed record OfficeDto(
    Guid Id,
    string Name,
    string StreetAddress,
    OfficeCityDto City,
    int Desks,
    string OpensAt,
    string ClosesAt,
    bool IsHeadquarters,
    bool IsViewers,
    IReadOnlyList<OfficeTeammateDto> Teammates,
    IReadOnlyList<OfficeClosureDto> Closures,
    ForecastState ForecastState,
    OfficeForecastDto? Forecast);

/// <summary>
/// A closure or local event at an office (L2-061): its kind, <c>"holiday"</c> or
/// <c>"local-event"</c>, its title and detail from the calendar, and its date in the office's own
/// place, <c>"2025-12-08"</c>. A holiday on the office's date today closes it (L2-059).
/// </summary>
public sealed record OfficeClosureDto(string Kind, string Title, string Detail, string Date);

/// <summary>An office's city: its name, region, country and IANA time zone, and never a position.</summary>
public sealed record OfficeCityDto(string CityName, string? Region, string CountryCode, string TimeZoneId);

/// <summary>
/// A teammate on an office's card: their id, name, initials and colour, and nothing more: no
/// postal code, no email and no position (L2-058, L2-007).
/// </summary>
public sealed record OfficeTeammateDto(Guid TeammateId, string Name, string Initials, string Colour);

internal sealed class GetOfficesQueryHandler(
    IAppDbContext database, ICurrentTeammate currentTeammate, OfficeConditionsReader conditions)
    : IRequestHandler<GetOfficesQuery, OfficesDto>
{
    public async Task<OfficesDto> Handle(GetOfficesQuery request, CancellationToken cancellationToken)
    {
        var viewer = await database.Teammates.AsNoTracking()
            .Where(t => t.Id == currentTeammate.TeammateId && t.TeamId == request.TeamId)
            .Select(t => new { t.OfficeId })
            .SingleOrDefaultAsync(cancellationToken)
            ?? throw RefusedException.NotFound(ErrorCodes.TeamNotFound);

        var offices = await database.Offices.AsNoTracking()
            .Where(o => o.TeamId == request.TeamId)
            .OrderBy(o => o.AddedAt)
            .ThenBy(o => o.Id)
            .Select(o => new
            {
                o.Id,
                o.Name,
                o.StreetAddress,
                CityName = o.City.Name,
                o.City.Region,
                o.City.CountryCode,
                o.City.TimeZoneId,
                o.City.Latitude,
                o.City.Longitude,
                o.Desks,
                o.OpensAt,
                o.ClosesAt,
                o.IsHeadquarters,
            })
            .ToListAsync(cancellationToken);

        // Only what a card holds about a teammate is read: their name and colour (L2-058).
        var teammates = await database.Teammates.AsNoTracking()
            .Where(t => t.TeamId == request.TeamId && t.OfficeId != null)
            .OrderBy(t => t.JoinedAt)
            .Select(t => new { t.Id, t.Name, t.Colour, t.OfficeId })
            .ToListAsync(cancellationToken);
        var byOffice = teammates.ToLookup(t => t.OfficeId!.Value);
        var officeIds = offices.Select(o => o.Id).ToHashSet();

        // The weather once per city, in parallel; the position goes to the source and never to the browser.
        var forecasts = await conditions.ForecastsAtAsync(
            offices.Select(o => (o.Latitude, o.Longitude)), cancellationToken);

        return new OfficesDto(
            offices.Select(o =>
            {
                var (state, forecast) = OfficeConditionsReader.Of(forecasts, o.Latitude, o.Longitude);
                return new OfficeDto(
                    o.Id,
                    o.Name,
                    o.StreetAddress,
                    new OfficeCityDto(o.CityName, o.Region, o.CountryCode, o.TimeZoneId),
                    o.Desks,
                    Clock(o.OpensAt),
                    Clock(o.ClosesAt),
                    o.IsHeadquarters,
                    viewer.OfficeId == o.Id,
                    // The viewer first, as the mocks draw Sofia in Milan, then in the order they joined.
                    byOffice[o.Id]
                        .OrderBy(t => t.Id != currentTeammate.TeammateId)
                        .Select(t => new OfficeTeammateDto(t.Id, t.Name, TeammateInitials.Of(t.Name), t.Colour))
                        .ToList(),
                    [],
                    state,
                    forecast);
            }).ToList(),
            teammates.Count(t => officeIds.Contains(t.OfficeId!.Value)));
    }

    private static string Clock(TimeOnly time) => time.ToString("HH:mm", CultureInfo.InvariantCulture);
}
