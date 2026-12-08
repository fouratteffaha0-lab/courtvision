const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const DEMO_PASSWORD = "courtvision";

function d(year, month, day, hour = 0, minute = 0) {
  return new Date(Date.UTC(year, month - 1, day, hour, minute));
}

const TEAM_NAME = "Lycée Carnot U18";
const SEASON_NAME = "2025–26";

// Points, attacks, blocks and aces are exact to the season report in the spec
// (654 points = 510 attacks + 66 blocks + 78 aces).
const PLAYERS = [
  { first: "Lucas", last: "Moreau", jersey: 7, pos: "OUTSIDE_HITTER", height: 186, weight: 75, birth: [2008, 5, 14], captain: true, points: 128, attacks: 103, blocks: 9, aces: 16, matches: 8, attended: 19, serves: 140, digs: 96, errors: 28 },
  { first: "Antoine", last: "Bernard", jersey: 11, pos: "OPPOSITE", height: 190, weight: 82, birth: [2007, 11, 23], points: 112, attacks: 87, blocks: 10, aces: 15, matches: 8, attended: 18 },
  { first: "Hugo", last: "Petit", jersey: 4, pos: "MIDDLE_BLOCKER", height: 194, weight: 88, birth: [2008, 3, 2], points: 94, attacks: 72, blocks: 14, aces: 8, matches: 8, attended: 20 },
  { first: "Nathan", last: "Laurent", jersey: 9, pos: "OUTSIDE_HITTER", height: 185, weight: 78, birth: [2008, 7, 19], points: 86, attacks: 67, blocks: 6, aces: 13, matches: 8, attended: 19 },
  { first: "Mathis", last: "Dubois", jersey: 2, pos: "SETTER", height: 181, weight: 70, birth: [2009, 1, 15], points: 58, attacks: 47, blocks: 3, aces: 8, matches: 8, attended: 18 },
  { first: "Louis", last: "Martin", jersey: 12, pos: "MIDDLE_BLOCKER", height: 192, weight: 85, birth: [2008, 2, 27], points: 67, attacks: 49, blocks: 12, aces: 6, matches: 8, attended: 17 },
  { first: "Arthur", last: "Lefebvre", jersey: 6, pos: "OUTSIDE_HITTER", height: 183, weight: 76, birth: [2007, 9, 8], points: 38, attacks: 31, blocks: 4, aces: 3, matches: 7, attended: 18 },
  { first: "Raphaël", last: "Girard", jersey: 15, pos: "MIDDLE_BLOCKER", height: 191, weight: 83, birth: [2008, 10, 11], points: 31, attacks: 24, blocks: 5, aces: 2, matches: 6, attended: 17 },
  { first: "Jules", last: "Rousseau", jersey: 3, pos: "SETTER", height: 178, weight: 68, birth: [2008, 12, 5], points: 22, attacks: 17, blocks: 1, aces: 4, matches: 6, attended: 16 },
  { first: "Gabriel", last: "Fontaine", jersey: 10, pos: "OPPOSITE", height: 188, weight: 80, birth: [2008, 6, 21], points: 18, attacks: 13, blocks: 2, aces: 3, matches: 5, attended: 15 },
  { first: "Adam", last: "Chevalier", jersey: 1, pos: "LIBERO", height: 174, weight: 65, birth: [2009, 4, 3], points: 0, attacks: 0, blocks: 0, aces: 0, matches: 8, attended: 16 },
  { first: "Sacha", last: "François", jersey: 8, pos: "LIBERO", height: 176, weight: 72, birth: [2008, 8, 30], points: 0, attacks: 0, blocks: 0, aces: 0, matches: 6, attended: 14 },
];

const STARTING_SIX = {
  2: 1,
  7: 2,
  4: 3,
  11: 4,
  9: 5,
  12: 6,
};

// Completed matches, oldest first. Sets are [Carnot, opponent].
const MATCHES = [
  { date: [2025, 9, 10], opponent: "Lycée Buffon", homeAway: "HOME", venue: "Gymnase Carnot", round: "Round 1", sets: [[25, 19], [23, 25], [25, 21], [25, 18]], opponentErrors: 12 },
  { date: [2025, 9, 17], opponent: "Lycée Montaigne", homeAway: "AWAY", venue: "Gymnase Montaigne", round: "Round 2", sets: [[25, 18], [25, 20], [25, 17]], opponentErrors: 10 },
  { date: [2025, 9, 24], opponent: "Lycée Henri-IV", homeAway: "HOME", venue: "Gymnase Carnot", round: "Round 3", sets: [[25, 22], [21, 25], [25, 20], [21, 25], [12, 15]], opponentErrors: 11 },
  { date: [2025, 10, 1], opponent: "Lycée Voltaire", homeAway: "AWAY", venue: "Gymnase Voltaire", round: "Round 4", sets: [[25, 19], [22, 25], [25, 18], [25, 21]], opponentErrors: 9 },
  { date: [2025, 10, 8], opponent: "Lycée Chaptal", homeAway: "HOME", venue: "Gymnase Carnot", round: "Round 5", sets: [[25, 17], [25, 22], [25, 18]], opponentErrors: 8 },
  { date: [2025, 10, 15], opponent: "Lycée Condorcet", homeAway: "AWAY", venue: "Gymnase Condorcet", round: "Round 6", sets: [[25, 23], [23, 25], [25, 21], [24, 26], [10, 15]], opponentErrors: 14 },
  { date: [2025, 10, 22], opponent: "Lycée Turgot", homeAway: "AWAY", venue: "Gymnase Turgot", round: "Round 7", sets: [[25, 21], [24, 26], [25, 20], [25, 19]], opponentErrors: 12 },
  { date: [2025, 10, 29], opponent: "Lycée Buffon", homeAway: "HOME", venue: "Gymnase Carnot", round: "Round 8", sets: [[25, 19], [23, 25], [25, 21], [25, 18]], opponentErrors: 13 },
];

const UPCOMING_MATCH = {
  date: [2025, 11, 5],
  opponent: "Lycée Montaigne",
  homeAway: "AWAY",
  venue: "Gymnase Montaigne",
  round: "Round 9",
};

// Exact match sheet for Carnot vs Buffon, 29 October (from the spec). Keyed by jersey.
const MATCH_29OCT = {
  7: { a: 15, b: 2, s: 18, ace: 3, dig: 12, err: 4 },
  11: { a: 12, b: 1, s: 16, ace: 2, dig: 10, err: 3 },
  4: { a: 8, b: 4, s: 14, ace: 1, dig: 5, err: 2 },
  9: { a: 9, b: 1, s: 17, ace: 2, dig: 8, err: 4 },
  2: { a: 2, b: 0, s: 20, ace: 2, dig: 9, err: 2 },
  12: { a: 7, b: 3, s: 12, ace: 1, dig: 4, err: 2 },
  6: { a: 3, b: 1, s: 9, ace: 1, dig: 5, err: 1 },
  15: { a: 2, b: 1, s: 8, ace: 0, dig: 3, err: 1 },
  3: { a: 1, b: 0, s: 6, ace: 1, dig: 4, err: 1 },
  10: { a: 0, b: 0, s: 5, ace: 0, dig: 2, err: 1 },
  1: { a: 0, b: 0, s: 0, ace: 0, dig: 20, err: 1 },
  8: { a: 0, b: 0, s: 0, ace: 0, dig: 8, err: 0 },
};

const SIT_OUT = {
  6: [3],
  15: [1, 5],
  3: [2, 4],
  10: [0, 1, 3],
  8: [2, 5],
};

const SEPT_SESSIONS = [
  [1, "Serve & receive"], [2, "Team defense"], [4, "Blocking footwork"], [5, "Serve consistency"],
  [8, "Match preparation"], [9, "Defensive systems"], [11, "Attack transitions"], [12, "Attack patterns"],
  [15, "Serve & receive"], [18, "Team defense"], [22, "Blocking footwork"], [25, "Serve consistency"],
];
const OCT_SESSIONS = [
  [6, "Attack patterns"], [9, "Team defense"], [13, "Blocking footwork"], [16, "Serve consistency"],
  [20, "Match preparation"], [23, "Defensive systems"], [27, "Serve & receive"], [30, "Attack transitions"],
];

// Lucas's recent six sessions (Oct 13 -> Oct 30) per the spec.
const LUCAS_RECENT = ["PRESENT", "ABSENT", "PRESENT", "LATE", "PRESENT", "PRESENT"];

function split(total, parts) {
  const out = [];
  const base = Math.floor(total / parts);
  const remainder = total % parts;
  for (let i = 0; i < parts; i += 1) out.push(base + (i < remainder ? 1 : 0));
  return out;
}

async function reset() {
  await prisma.auditLog.deleteMany();
  await prisma.playerAvailability.deleteMany();
  await prisma.matchPlayerStat.deleteMany();
  await prisma.matchSet.deleteMany();
  await prisma.match.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.trainingSession.deleteMany();
  await prisma.seasonRoster.deleteMany();
  await prisma.teamInvitation.deleteMany();
  await prisma.player.deleteMany();
  await prisma.season.deleteMany();
  await prisma.teamMembership.deleteMany();
  await prisma.team.deleteMany();
  await prisma.authToken.deleteMany();
  await prisma.session.deleteMany();
  await prisma.rateLimitBucket.deleteMany();
  await prisma.user.deleteMany();
}

async function main() {
  await reset();

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const coach = await prisma.user.create({
    data: {
      email: "camille.martin@lycee-carnot.fr",
      passwordHash,
      displayName: "Camille Martin",
      status: "ACTIVE",
      emailVerifiedAt: d(2025, 8, 20),
    },
  });
  const assistant = await prisma.user.create({
    data: {
      email: "sophie.dubois@lycee-carnot.fr",
      passwordHash,
      displayName: "Sophie Dubois",
      status: "ACTIVE",
      emailVerifiedAt: d(2025, 8, 20),
    },
  });
  const lucasUser = await prisma.user.create({
    data: {
      email: "lucas.moreau@lycee-carnot.fr",
      passwordHash,
      displayName: "Lucas Moreau",
      status: "ACTIVE",
      emailVerifiedAt: d(2025, 8, 20),
    },
  });
  const tester = await prisma.user.create({
    data: {
      email: "test@courtvision.app",
      passwordHash: await bcrypt.hash("test1234", 10),
      displayName: "Test Coach",
      status: "ACTIVE",
      emailVerifiedAt: d(2025, 8, 20),
    },
  });

  const team = await prisma.team.create({
    data: {
      name: TEAM_NAME,
      slug: "lycee-carnot-u18",
      sportCode: "VOLLEYBALL",
      timezone: "Europe/Paris",
      locale: "en",
      status: "ACTIVE",
      createdById: coach.id,
    },
  });

  await prisma.teamMembership.createMany({
    data: [
      { teamId: team.id, userId: coach.id, role: "COACH", status: "ACTIVE" },
      { teamId: team.id, userId: assistant.id, role: "ASSISTANT", status: "ACTIVE" },
      { teamId: team.id, userId: lucasUser.id, role: "PLAYER", status: "ACTIVE" },
      { teamId: team.id, userId: tester.id, role: "COACH", status: "ACTIVE" },
    ],
  });

  const season = await prisma.season.create({
    data: {
      teamId: team.id,
      name: SEASON_NAME,
      startsOn: d(2025, 9, 1),
      endsOn: d(2026, 6, 30),
      status: "ACTIVE",
      createdById: coach.id,
    },
  });

  const playerRecords = {};
  const rosterRecords = {};

  for (const p of PLAYERS) {
    const player = await prisma.player.create({
      data: {
        userId: p.first === "Lucas" ? lucasUser.id : undefined,
        firstName: p.first,
        lastName: p.last,
        birthDate: d(p.birth[0], p.birth[1], p.birth[2]),
        heightCm: p.height,
        weightKg: p.weight,
        status: "ACTIVE",
      },
    });
    const roster = await prisma.seasonRoster.create({
      data: {
        teamId: team.id,
        seasonId: season.id,
        playerId: player.id,
        jerseyNumber: p.jersey,
        positionCode: p.pos,
        isCaptain: Boolean(p.captain),
        status: "ACTIVE",
      },
    });
    playerRecords[p.jersey] = player;
    rosterRecords[p.jersey] = roster;
  }

  // Training sessions
  const completedSessions = [];
  for (const [day, theme] of SEPT_SESSIONS) {
    completedSessions.push({ date: d(2025, 9, day, 17, 0), theme });
  }
  for (const [day, theme] of OCT_SESSIONS) {
    completedSessions.push({ date: d(2025, 10, day, 17, 0), theme });
  }

  const sessionRecords = [];
  for (const s of completedSessions) {
    const session = await prisma.trainingSession.create({
      data: {
        teamId: team.id,
        seasonId: season.id,
        theme: s.theme,
        startsAt: s.date,
        endsAt: new Date(s.date.getTime() + 90 * 60 * 1000),
        durationMinutes: 90,
        venue: "Gymnase Carnot",
        status: "COMPLETED",
        createdById: coach.id,
        createdAt: d(2025, 8, 28),
      },
    });
    sessionRecords.push(session);
  }

  await prisma.trainingSession.create({
    data: {
      teamId: team.id,
      seasonId: season.id,
      theme: "Serve & receive",
      startsAt: d(2025, 11, 3, 17, 0),
      endsAt: d(2025, 11, 3, 18, 30),
      durationMinutes: 90,
      venue: "Gymnase Carnot",
      status: "SCHEDULED",
      createdById: coach.id,
    },
  });

  // Attendance across the 20 completed sessions.
  const totalSessions = sessionRecords.length;
  for (const p of PLAYERS) {
    const roster = rosterRecords[p.jersey];
    const statuses = [];
    if (p.first === "Lucas") {
      const leading = totalSessions - LUCAS_RECENT.length;
      for (let i = 0; i < leading; i += 1) statuses.push("PRESENT");
      statuses.push(...LUCAS_RECENT);
    } else {
      for (let i = 0; i < totalSessions; i += 1) {
        statuses.push(i < p.attended ? "PRESENT" : "ABSENT");
      }
    }
    for (let i = 0; i < totalSessions; i += 1) {
      await prisma.attendance.create({
        data: {
          teamId: team.id,
          seasonId: season.id,
          trainingSessionId: sessionRecords[i].id,
          seasonRosterId: roster.id,
          status: statuses[i],
          lateMinutes: statuses[i] === "LATE" ? 10 : null,
          recordedById: assistant.id,
          recordedAt: new Date(sessionRecords[i].startsAt.getTime() + 2 * 60 * 60 * 1000),
        },
      });
    }
  }

  // Availability
  await prisma.playerAvailability.createMany({
    data: [
      {
        teamId: team.id, seasonId: season.id, seasonRosterId: rosterRecords[10].id,
        type: "INJURY", status: "ACTIVE", startDate: d(2025, 10, 27),
        expectedReturnDate: d(2025, 11, 10), description: "Ankle sprain", createdById: coach.id,
      },
      {
        teamId: team.id, seasonId: season.id, seasonRosterId: rosterRecords[8].id,
        type: "INJURY", status: "ACTIVE", startDate: d(2025, 10, 25),
        expectedReturnDate: d(2025, 11, 6), description: "Wrist strain", createdById: coach.id,
      },
      {
        teamId: team.id, seasonId: season.id, seasonRosterId: rosterRecords[7].id,
        type: "INJURY", status: "RESOLVED", startDate: d(2025, 9, 4),
        endDate: d(2025, 9, 9), description: "Mild quadriceps strain", createdById: coach.id,
      },
    ],
  });

  // Matches
  const matchRecords = [];
  for (const m of MATCHES) {
    const match = await prisma.match.create({
      data: {
        teamId: team.id,
        seasonId: season.id,
        opponentName: m.opponent,
        venue: m.venue,
        homeAway: m.homeAway,
        startsAt: d(m.date[0], m.date[1], m.date[2], 15, 0),
        competition: "League",
        round: m.round,
        status: "COMPLETED",
        opponentErrors: m.opponentErrors,
        createdById: coach.id,
        lockedAt: d(m.date[0], m.date[1], m.date[2], 18, 0),
      },
    });
    await prisma.matchSet.createMany({
      data: m.sets.map(([teamScore, opponentScore], index) => ({
        matchId: match.id,
        teamId: team.id,
        seasonId: season.id,
        setNumber: index + 1,
        teamScore,
        opponentScore,
      })),
    });
    matchRecords.push(match);
  }

  await prisma.match.create({
    data: {
      teamId: team.id,
      seasonId: season.id,
      opponentName: UPCOMING_MATCH.opponent,
      venue: UPCOMING_MATCH.venue,
      homeAway: UPCOMING_MATCH.homeAway,
      startsAt: d(UPCOMING_MATCH.date[0], UPCOMING_MATCH.date[1], UPCOMING_MATCH.date[2], 15, 0),
      competition: "League",
      round: UPCOMING_MATCH.round,
      status: "SCHEDULED",
      createdById: coach.id,
    },
  });

  // Match player statistics.
  const lastIndex = matchRecords.length - 1; // 29 October

  for (let mi = 0; mi < matchRecords.length; mi += 1) {
    const match = matchRecords[mi];
    const isLast = mi === lastIndex;

    for (let pi = 0; pi < PLAYERS.length; pi += 1) {
      const p = PLAYERS[pi];
      const roster = rosterRecords[p.jersey];
      const isLibero = p.pos === "LIBERO";

      const sit = SIT_OUT[p.jersey] || [];
      if (!isLast && sit.includes(mi)) continue;

      let a;
      let b;
      let ace;
      let s;
      let dig;
      let err;

      if (isLast) {
        const exact = MATCH_29OCT[p.jersey];
        a = exact.a; b = exact.b; ace = exact.ace; s = exact.s; dig = exact.dig; err = exact.err;
      } else {
        const playedOther = PLAYERS.length ? (7 - sit.length) : 0;
        const remA = p.attacks - MATCH_29OCT[p.jersey].a;
        const remB = p.blocks - MATCH_29OCT[p.jersey].b;
        const remAce = p.aces - MATCH_29OCT[p.jersey].ace;
        const slot = mi - sit.filter((x) => x < mi).length;
        const aShares = split(remA, playedOther);
        const bShares = split(remB, playedOther);
        const aceShares = split(remAce, playedOther);
        a = aShares[slot];
        b = bShares[slot];
        ace = aceShares[slot];
        if (isLibero) {
          s = 0;
          dig = 8 + ((pi + mi) % 6);
          err = (pi + mi) % 2;
        } else {
          s = ace + 8 + ((pi + mi) % 6);
          dig = 3 + ((pi * 2 + mi) % 7);
          err = (pi + mi) % 3;
        }
        if (p.first === "Lucas") {
          const slotEligible = mi;
          s = split(p.serves - MATCH_29OCT[7].s, 7)[slotEligible];
          dig = split(p.digs - MATCH_29OCT[7].dig, 7)[slotEligible];
          err = split(p.errors - MATCH_29OCT[7].err, 7)[slotEligible];
        }
      }

      const attackAttempts = isLibero || a === 0 ? 0 : a + Math.round(a * 0.72);

      await prisma.matchPlayerStat.create({
        data: {
          matchId: match.id,
          teamId: team.id,
          seasonId: season.id,
          seasonRosterId: roster.id,
          playerNameSnapshot: `${p.first} ${p.last}`,
          jerseyNumberSnapshot: p.jersey,
          positionCodeSnapshot: p.pos,
          isStarter: Boolean(STARTING_SIX[p.jersey]),
          startingPosition: STARTING_SIX[p.jersey] || null,
          played: true,
          isMvp: isLast && p.jersey === 7,
          attacksSuccessful: a,
          attackAttempts,
          attackErrors: Math.round(a * 0.72),
          blocks: b,
          serveAttempts: s,
          aces: ace,
          digs: dig,
          otherErrors: err,
        },
      });
    }
  }

  console.log("Seed complete.");
  console.log(`  Team:    ${team.name}`);
  console.log(`  Season:  ${season.name}`);
  console.log(`  Users:   camille.martin@lycee-carnot.fr (coach)`);
  console.log(`           sophie.dubois@lycee-carnot.fr (assistant)`);
  console.log(`           lucas.moreau@lycee-carnot.fr (player)`);
  console.log(`  Password for all demo users: ${DEMO_PASSWORD}`);
  console.log(`  ---`);
  console.log(`  TEST ACCOUNT (full coach access)`);
  console.log(`    email:    test@courtvision.app`);
  console.log(`    password: test1234`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
