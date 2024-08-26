// Member Check in 

module.exports = (sequelize, Sequelize) => {
  const psmbrchk = sequelize.define("psmbrchk", {
    psmbruid: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Member ID
    },
    pschkref: {
      type: Sequelize.STRING(50),
      allowNull: false
      // Check In Reference Number
    },
    pschkday: {
      type: Sequelize.INTEGER,
      defaultValue: 0
      // Checked In Days - Streaks
    },
    pschkpts: {
      type: Sequelize.DECIMAL(15, 2),
      defaultValue: 0
      // Checked In Entitle Points
    },
    pschkent: {
      type: Sequelize.STRING,
      defaultValue: ""
      // Checked In Entitle Description
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psmbruid', 'pschkref']
        }
      ]
    });

  return psmbrchk;
};