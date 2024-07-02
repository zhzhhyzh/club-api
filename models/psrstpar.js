// Reservation Timeslot Parameter

module.exports = (sequelize, Sequelize) => {
  const psrstpar = sequelize.define("psrstpar", {
    psrsvcde: {
      type: Sequelize.STRING(10),
      allowNull: false,
      // Reservation Code (Table Code / Room Code)
    },
    psrsvtyp: {
      type: Sequelize.STRING(10),
      allowNull: false
      // Reservation Type (RSVTYPE: R - Room, T - Table)
    },
    psrstday: {
      type: Sequelize.STRING(10),
      allowNull: false
      // Reservation Timeslot Day (DAY: MON - Monday, TUE - Tuesday...)
    },
    psrstses: {
      type: Sequelize.STRING(10),
      allowNull: false
      // Reservation Timeslot Session (SESSION: MON - Morning, AFT - Afternoon, NGT - Night)
    },
    psrstsst: {
      type: Sequelize.STRING(4),
      allowNull: false
      // Reservation Session Start Time (HourMinute. 1800)
    },
    psrstest: {
      type: Sequelize.STRING(4),
      allowNull: false
      // Reservation Session End Time (HourMinute. 1200)
    },
    psrstind: {
      type: Sequelize.STRING(1),
      defualtValue: "Y"
      // Reservation Timeslot Indicator (YESORNO: Y - Yes, N - No)
    },
    crtuser: {
      type: Sequelize.STRING(255)
      // Creation User
    },
    mntuser: {
      type: Sequelize.STRING(255)
      // Last Maint User
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psrsvcde', 'psrsvtyp', 'psrstday', 'psrstses'],
        }
      ]
    });

  return psrstpar;
};