// WorkGroup's User Parameter

module.exports = (sequelize, Sequelize) => {
  const prwrkusr = sequelize.define("prwrkusr", {
    prwrkusr: {
      type: Sequelize.STRING(255),
      defaultValue: ''
      // Workgroup User
    },
    prwrkgrp: {
      type: Sequelize.STRING(10),
      defaultValue: ''
      // Workgroup Group
    },
    prwrkcde: {
      type: Sequelize.STRING(25),
      allowNull: false
      // Workgroup Code
    },
    prspvind: {
      type: Sequelize.BOOLEAN,
      defaultValue: false
      // Supervisor Indicator
    },
    prlstasdt: {
      type: Sequelize.DATE,
      defaultValue: Sequelize.NOW
    },
    crtuser: {
      type: Sequelize.STRING(255)
      // Creation User
    },
    mntuser: {
      type: Sequelize.STRING(255)
      // Maintenance User
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['prwrkuser', 'prwrkgrp', 'prwrkcde']
        }
      ]
    });

  return prwrkusr;
};