namespace Mondino.Domain.Offices;

/// <summary>
/// An office's opening hours, Monday to Friday, in its own time (L2-059): it opens at one of 07:00
/// to 10:00 and closes at one of 16:00 to 20:00, each on the half hour, and closes after it opens.
/// </summary>
public sealed record OfficeHours
{
    private static readonly TimeOnly EarliestOpening = new(7, 0);
    private static readonly TimeOnly LatestOpening = new(10, 0);
    private static readonly TimeOnly EarliestClosing = new(16, 0);
    private static readonly TimeOnly LatestClosing = new(20, 0);

    public OfficeHours(TimeOnly opensAt, TimeOnly closesAt)
    {
        if (!OnTheHalfHour(opensAt) || opensAt < EarliestOpening || opensAt > LatestOpening)
        {
            throw new ArgumentOutOfRangeException(nameof(opensAt), opensAt, "An office opens on the half hour, from 07:00 to 10:00.");
        }

        if (!OnTheHalfHour(closesAt) || closesAt < EarliestClosing || closesAt > LatestClosing)
        {
            throw new ArgumentOutOfRangeException(nameof(closesAt), closesAt, "An office closes on the half hour, from 16:00 to 20:00.");
        }

        OpensAt = opensAt;
        ClosesAt = closesAt;
    }

    public TimeOnly OpensAt { get; }

    public TimeOnly ClosesAt { get; }

    private static bool OnTheHalfHour(TimeOnly time) =>
        time.Second == 0 && time.Millisecond == 0 && time.Minute is 0 or 30;
}
