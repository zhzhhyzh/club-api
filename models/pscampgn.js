// Campaign Parameter

module.exports = (sequelize, Sequelize) => {
  const pscampgn = sequelize.define("pscampgn", {
    pscamcde: {
      type: Sequelize.STRING(25),
      allowNull: false,
      // Campaign Code
    },
    pscamtyp: {
      type: Sequelize.STRING(10),
      allowNull: false
      // Campaign Type (CAMTYP: E - Point Earning, G - Giveaway)
    },
    pscamdsc: {
      type: Sequelize.STRING,
      allowNull: false
      // Campaign Description
    },
    pscamlds: {
      type: Sequelize.STRING,
      defaultValue: ""
      // Campaign Local Description
    },
    pscamsts: {
      type: Sequelize.STRING(1),
      defaultValue: "Y"
      // Campaign Status (YESORNO: Y - Yes, N - No)
    },
    pscamstd: {
      type: Sequelize.DATE,
      defaultValue: new Date()
      // Campaign Start Date
    },
    pscamexp: {
      type: Sequelize.DATE,
      // Campaign Expired Date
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
          fields: ['pscamcde']
        }
      ]
    });

  return pscampgn;
};