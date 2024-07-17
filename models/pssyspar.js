// System Parameter

module.exports = (sequelize, Sequelize) => {
  const pssyspar = sequelize.define("pssyspar", {
    pscomnme: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Company Name
    },
    pscomidn: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Company ID Number
    },
    psvchmax: {
      type: Sequelize.INTEGER,
      defaultValue: 3
      // Maximum Saved Vehicle
    },
    psdrvmax: {
      type: Sequelize.INTEGER,
      defaultValue: 3
      // Maximum Saved Driver
    },
    pstrknod: {
      type: Sequelize.INTEGER,
      defaultValue: 1
      // Minimum Day of turning off tracking
    },
    pstrkxod: {
      type: Sequelize.INTEGER,
      defaultValue: 30
      // Maximum Day of turning off Tracking
    },
    pslotime: {
      type: Sequelize.INTEGER,
      defaultValue: 300
      // Auto Logout timer(Seconds)
    },
    mntuser: {
      type: Sequelize.STRING(255)
      // Last Maint User
    }
  }, { freezeTableName: true },
    {
    });

  return pssyspar;
};