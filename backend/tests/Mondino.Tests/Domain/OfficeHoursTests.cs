// Traces to: L2-059, L2-062
// Description: An office opens on the half hour from 07:00 to 10:00 and closes on the half hour from 16:00 to 20:00

using Mondino.Domain.Offices;

namespace Mondino.Tests.Domain;

public sealed class OfficeHoursTests
{
    [Theory]
    [InlineData("07:00", "16:00")]
    [InlineData("09:00", "17:30")]
    [InlineData("09:00", "18:00")]
    [InlineData("10:00", "20:00")]
    public void Hours_on_the_half_hour_within_the_lists_are_kept(string opensAt, string closesAt)
    {
        var hours = new OfficeHours(TimeOnly.Parse(opensAt), TimeOnly.Parse(closesAt));

        Assert.Equal(TimeOnly.Parse(opensAt), hours.OpensAt);
        Assert.Equal(TimeOnly.Parse(closesAt), hours.ClosesAt);
    }

    [Theory]
    [InlineData("06:30", "17:00")]
    [InlineData("10:30", "17:00")]
    [InlineData("09:15", "17:00")]
    [InlineData("09:00", "15:30")]
    [InlineData("09:00", "20:30")]
    [InlineData("09:00", "17:45")]
    public void Hours_off_the_half_hour_or_outside_the_lists_are_refused(string opensAt, string closesAt) =>
        Assert.Throws<ArgumentOutOfRangeException>(() => new OfficeHours(TimeOnly.Parse(opensAt), TimeOnly.Parse(closesAt)));
}
