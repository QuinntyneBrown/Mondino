using Mondino.Domain.Teams;

namespace Mondino.Domain.Offices;

/// <summary>
/// A place a team works from (L2-058): its name, its city, its street address, its desks and its
/// opening hours. Its city is a <see cref="City"/> as a teammate's is; its street address is the
/// office's own, shown to its team and never sent to an outside source (L2-064). An office gives no
/// one a role.
/// </summary>
public sealed class Office
{
    public const int MaxNameLength = 60;
    public const int MaxStreetAddressLength = 120;
    public const int MinDesks = 1;
    public const int MaxDesks = 9_999;

    private Office()
    {
        Name = string.Empty;
        StreetAddress = string.Empty;
        City = null!;
    }

    public Office(
        Guid id,
        Guid teamId,
        string name,
        string streetAddress,
        City city,
        int desks,
        OfficeHours hours,
        bool isHeadquarters,
        DateTimeOffset addedAt)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);
        ArgumentException.ThrowIfNullOrWhiteSpace(streetAddress);
        ArgumentNullException.ThrowIfNull(city);
        ArgumentNullException.ThrowIfNull(hours);
        name = name.Trim();
        streetAddress = streetAddress.Trim();
        ArgumentOutOfRangeException.ThrowIfGreaterThan(name.Length, MaxNameLength, nameof(name));
        ArgumentOutOfRangeException.ThrowIfGreaterThan(streetAddress.Length, MaxStreetAddressLength, nameof(streetAddress));
        ArgumentOutOfRangeException.ThrowIfLessThan(desks, MinDesks);
        ArgumentOutOfRangeException.ThrowIfGreaterThan(desks, MaxDesks);
        Id = id;
        TeamId = teamId;
        Name = name;
        StreetAddress = streetAddress;
        City = city;
        CityId = city.Id;
        Desks = desks;
        OpensAt = hours.OpensAt;
        ClosesAt = hours.ClosesAt;
        IsHeadquarters = isHeadquarters;
        AddedAt = addedAt;
    }

    public Guid Id { get; private set; }

    public Guid TeamId { get; private set; }

    public string Name { get; private set; }

    /// <summary>The office's street address: "Via Tortona 31, 20144 Milano MI". It never leaves the API for an outside source.</summary>
    public string StreetAddress { get; private set; }

    public Guid CityId { get; private set; }

    public City City { get; private set; }

    public int Desks { get; private set; }

    /// <summary>When the office opens, Monday to Friday, in its own time.</summary>
    public TimeOnly OpensAt { get; private set; }

    /// <summary>When the office closes, Monday to Friday, in its own time.</summary>
    public TimeOnly ClosesAt { get; private set; }

    /// <summary>The office's opening hours, Monday to Friday (L2-059), kept as its two times.</summary>
    public OfficeHours Hours => new(OpensAt, ClosesAt);

    /// <summary>Whether the office is the team's headquarters, its "HQ". How an office becomes it is not designed yet (L2-058).</summary>
    public bool IsHeadquarters { get; private set; }

    /// <summary>When the office was added: the team's offices are listed in this order.</summary>
    public DateTimeOffset AddedAt { get; private set; }
}
