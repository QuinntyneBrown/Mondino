using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Mondino.Application.Persistence;
using Mondino.Domain.Moments;
using Mondino.Domain.Offices;
using Mondino.Domain.SignIn;
using Mondino.Domain.Teams;

namespace Mondino.Infrastructure.Persistence;

/// <summary>The database through EF Core: PostgreSQL when deployed (docs/adr/0004), InMemory in tests.</summary>
public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options), IAppDbContext
{
    public DbSet<Team> Teams => Set<Team>();

    public DbSet<Teammate> Teammates => Set<Teammate>();

    public DbSet<City> Cities => Set<City>();

    public DbSet<SignInLink> SignInLinks => Set<SignInLink>();

    public DbSet<Office> Offices => Set<Office>();

    public Task<bool> CanConnectAsync(CancellationToken cancellationToken) => Database.CanConnectAsync(cancellationToken);

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        ArgumentNullException.ThrowIfNull(modelBuilder);

        modelBuilder.Entity<Team>(team =>
        {
            team.HasKey(t => t.Id);
            team.Property(t => t.Id).ValueGeneratedNever();
            team.Property(t => t.Name).HasMaxLength(80).IsRequired();
            team.Property(t => t.InviteToken).HasMaxLength(64).IsRequired();
            team.HasIndex(t => t.InviteToken).IsUnique();
            team.HasIndex(t => t.CreateRequestId).IsUnique();
            team.HasMany(t => t.Teammates).WithOne().HasForeignKey(t => t.TeamId);
            team.Navigation(t => t.Teammates).HasField("teammates");
            team.HasMany(t => t.Offices).WithOne().HasForeignKey(o => o.TeamId);
            team.Navigation(t => t.Offices).HasField("offices");
        });

        modelBuilder.Entity<Teammate>(teammate =>
        {
            teammate.HasKey(t => t.Id);
            teammate.Property(t => t.Id).ValueGeneratedNever();
            teammate.Property(t => t.Name).HasMaxLength(60).IsRequired();
            teammate.Property(t => t.Colour).HasMaxLength(16).IsRequired();
            teammate.Ignore(t => t.Initials);
            teammate.HasOne(t => t.City).WithMany().HasForeignKey(t => t.CityId);
            teammate.HasIndex(t => new { t.TeamId, t.JoinedAt });
            teammate.Property(t => t.PostalCode).HasMaxLength(12);
            teammate.HasIndex(t => new { t.TeamId, t.JoinRequestId }).IsUnique();
            teammate.Property(t => t.EmailFingerprint).HasMaxLength(64);
            teammate.HasIndex(t => t.EmailFingerprint);
            // The office the teammate works from (docs/adr/0032); an office removed leaves them in none.
            teammate.HasOne<Office>().WithMany().HasForeignKey(t => t.OfficeId).OnDelete(DeleteBehavior.SetNull);

            // The settings (docs/adr/0023): the unit and the clock by name, the kinds as one column of
            // names in their fixed order.
            teammate.Ignore(t => t.Settings);
            teammate.Property(t => t.TemperatureUnit).HasConversion<string>().HasMaxLength(16);
            teammate.Property(t => t.ClockFormat).HasConversion<string>().HasMaxLength(16);
            teammate.Property(t => t.MomentKinds)
                .HasConversion(
                    kinds => string.Join(',', kinds),
                    stored => MomentKindsOf(stored),
                    new ValueComparer<IReadOnlyList<MomentKind>>(
                        (a, b) => a!.SequenceEqual(b!),
                        kinds => kinds.Aggregate(0, (hash, kind) => HashCode.Combine(hash, kind)),
                        kinds => kinds.ToList()))
                .HasMaxLength(64);
        });

        modelBuilder.Entity<SignInLink>(link =>
        {
            link.HasKey(l => l.Id);
            link.Property(l => l.Id).ValueGeneratedNever();
            link.Property(l => l.TokenHash).HasMaxLength(64).IsRequired();
            link.HasIndex(l => l.TokenHash).IsUnique();
            link.Property(l => l.EmailFingerprint).HasMaxLength(64).IsRequired();
            link.HasIndex(l => l.EmailFingerprint);
            link.Property(l => l.SealedEmail).HasMaxLength(512).IsRequired();
            link.Property(l => l.UsedAt).IsConcurrencyToken();
        });

        modelBuilder.Entity<Office>(office =>
        {
            office.HasKey(o => o.Id);
            office.Property(o => o.Id).ValueGeneratedNever();
            office.Property(o => o.Name).HasMaxLength(Office.MaxNameLength).IsRequired();
            office.Property(o => o.StreetAddress).HasMaxLength(Office.MaxStreetAddressLength).IsRequired();
            office.HasOne(o => o.City).WithMany().HasForeignKey(o => o.CityId);
            office.HasIndex(o => new { o.TeamId, o.AddedAt });
            // The opening hours, Monday to Friday, are its two times.
            office.Ignore(o => o.Hours);
        });

        modelBuilder.Entity<City>(city =>
        {
            city.HasKey(c => c.Id);
            city.Property(c => c.Id).ValueGeneratedNever();
            city.Property(c => c.Name).HasMaxLength(120).IsRequired();
            city.Property(c => c.CountryCode).HasMaxLength(2).IsRequired();
            city.Property(c => c.TimeZoneId).HasMaxLength(64).IsRequired();
            city.Ignore(c => c.Position);
            city.HasIndex(c => new { c.CountryCode, c.Name });
            city.Property(c => c.DirectoryId).HasMaxLength(16);
            city.HasIndex(c => c.DirectoryId).IsUnique();
            city.Property(c => c.Region).HasMaxLength(120);
        });
    }

    private static List<MomentKind> MomentKindsOf(string stored) =>
        stored.Split(',', StringSplitOptions.RemoveEmptyEntries).Select(Enum.Parse<MomentKind>).ToList();
}
