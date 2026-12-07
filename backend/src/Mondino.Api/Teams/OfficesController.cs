using MediatR;
using Microsoft.AspNetCore.Mvc;
using Mondino.Application.Offices;

namespace Mondino.Api.Teams;

/// <summary>
/// The places a team works from, as its own teammates see them. Every action needs a session (the
/// fallback policy), and a team that is not the session's is answered 404 (L2-043, L2-063).
/// </summary>
[ApiController]
[Route("api/teams/{teamId:guid}/offices")]
public sealed class OfficesController(ISender sender) : ControllerBase
{
    /// <summary>The team's offices in the order they were added, each with who works there (L2-058).</summary>
    [HttpGet]
    public Task<OfficesDto> GetOffices(Guid teamId, CancellationToken cancellationToken) =>
        sender.Send(new GetOfficesQuery(teamId), cancellationToken);
}
