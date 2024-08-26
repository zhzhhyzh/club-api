// Member Campaign Entitlement History

module.exports = (sequelize, Sequelize) => {
  const psenthis = sequelize.define("psenthis", {
    psmbruid: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Member ID
    },
    pscamcde: {
      type: Sequelize.STRING(25),
      // allowNull: false,
      // Campaign Code
    },
    psentsqn: {
      type: Sequelize.INTEGER,
      allowNull: false
      // Entitlement Sequence Number 
    },
    psentrmk: {
      type: Sequelize.STRING,
      allowNull: false
      // Entitlement Description
    },
    psentsts: {
      type: Sequelize.STRING(1),
      defaultValue: "Y"
      // Entitlement Status (YESORNO: Y - Yes, N - No)
    },
    psenttyp: {
      type: Sequelize.STRING(10),
      defaultValue: "P"
      // Entitlement Type (ENTTYPE: P - Point, V - Voucher, T - Tier Up)
    },
    psentval: {
      type: Sequelize.STRING,
      // Entitlement Value
    },
    psentref: {
      type: Sequelize.STRING(50),
      defaultValue: ""
      // Entitlement Reference - Link to Order / Check In
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psmbruid', 'pscamcde', 'psentsqn', 'psentref']
        }
      ]
    });

  return psenthis;
};