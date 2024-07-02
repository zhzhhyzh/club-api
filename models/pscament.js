// Campaign Entitlement Rules Parameter

module.exports = (sequelize, Sequelize) => {
  const pscament = sequelize.define("pscament", {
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
    psentdsc: {
      type: Sequelize.STRING,
      allowNull: false
      // Entitlement Description
    },
    psentlds: {
      type: Sequelize.STRING,
      defaultValue: ""
      // Entitlement Local Description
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
    psentmin: {
      type: Sequelize.DECIMAL(15, 2),
      defaultValue: 0
      // Entitlement Minimum Spending
    },
    psentter: {
      type: Sequelize.STRING(10),
      allowNull: false
      // Entitlement Tier Code
    },
    psentrpt: {
      type: Sequelize.STRING(1),
      defaultValue: "N"
      // Entitlement Repeat Claim
    },
    psentmlr: {
      type: Sequelize.STRING(1),
      defaultValue: "N"
      // Entitlement Multiple Claim
    },
    psentexv: {
      type: Sequelize.STRING(1),
      defaultValue: "N"
      // Entitlement Exclude Voucher
    },
    psentrs1: {
      type: Sequelize.STRING,
      // Entitlement Reserve Field 1
    },
    psentrs2: {
      type: Sequelize.STRING,
      // Entitlement Reserve Field 2
    },
    psentrs3: {
      type: Sequelize.STRING,
      // Entitlement Reserve Field 3
    },
    psentrs4: {
      type: Sequelize.STRING,
      // Entitlement Reserve Field 4
    },
    psentrs5: {
      type: Sequelize.STRING,
      // Entitlement Reserve Field 5
    },
    psentpgm: {
      type: Sequelize.STRING
      // Entitlement Programme Name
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
          fields: ['pscamcde', 'psentsqn']
        }
      ]
    });

  return pscament;
};