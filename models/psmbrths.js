// Member Tier History

module.exports = (sequelize, Sequelize) => {
  const psmbrths = sequelize.define("psmbrths", {
    psmbruid: {
      type: Sequelize.STRING(255),
      allowNull: false
      // Member ID
    },
    psmbrpte: {
      type: Sequelize.STRING(25),
      defaultValue: ""
      // Previous Tier
    },
    psmbrtie: {
      type: Sequelize.STRING(25),
      allowNull: false
      // Tier Code
    },
    psmbrind: {
      type: Sequelize.STRING(10),
      allowNull: false
      // Tier Indicator (TIEIND: U - Tier up, D - Tier Down, N - New)
    },
    pstieacm: {
      type: Sequelize.DECIMAL(15, 2),
      defaultValue: 0
      // Accumulated Spent
    },
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psmbruid']
        }
      ]
    });

  return psmbrths;
};