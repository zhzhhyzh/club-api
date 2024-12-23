// Member QR Code

module.exports = (sequelize, Sequelize) => {
  const psmbrqrc = sequelize.define("psmbrqrc", {
    psmbruid: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Member ID
    },
    psqrcref: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // QR Code Reference
    },
    psqrcged: {
      type: Sequelize.DATE,
      allowNull: false,
      // QR Code Generate Date
    },
    psqrcsts: {
      type: Sequelize.STRING(1),
      defaultValue: "N"
      // QR Code Status ( General Code - YESORNO, Y - Yes, N - No )
    },
    psqrcusd: {
      type: Sequelize.DATE,
      // QR Code Used Date
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psmbruid', 'psqrcref']
        }
      ]
    });

  return psmbrqrc;
};