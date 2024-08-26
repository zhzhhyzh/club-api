// Rservation File (Lock Table / Room)

module.exports = (sequelize, Sequelize) => {
  const psresvlc = sequelize.define("psresvlc", {
    psmbruid: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Member ID
    },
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
    psrsvref: {
      type: Sequelize.STRING(50),
      allowNull: false
      // Reservation Reference Number
    },
    psrsvdat: {
      type: Sequelize.DATE,
      allowNull: false,
      // Reservation Date
    },
    psrstses: {
      type: Sequelize.STRING(10),
      allowNull: false
      // Reservation Timeslot Session (SESSION: MON - Morning, AFT - Afternoon, NGT - Night)
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psmbruid', 'psrsvref', 'psrsvcde']
        }
      ]
    });

  return psresvlc;
};
