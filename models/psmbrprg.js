// Member Purge Request

module.exports = (sequelize, Sequelize) => {
  const psmbrprg = sequelize.define("psmbrprg", {
    psmbruid: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Member ID
    },
    psprgref: {
      type: Sequelize.STRING(50),
      allowNull: false
      // Purge Reference Number
    },
    psprgrsn: {
      type: Sequelize.STRING(10),
      allowNull: false
      // Purge Reason Code ( General Code - DELRSN )
    },
    psprgrmk: {
      type: Sequelize.STRING(500),
      defaultValue: ""
      // Purge Remarks
    },
    psprgsts: {
      type: Sequelize.STRING(10),
      defaultValue: "PEN"
      // Purge Status ( General Code - APRV )
    },
    psprgstd: {
      type: Sequelize.DATE,
      defaultValue: new Date()
      // Purge Status Date
    },
    psprgpic: {
      type: Sequelize.STRING(25),
      defaultValue: ""
      // Purge Person In Charge
    },
    psprgprm: {
      type: Sequelize.STRING(500),
      // Purge PIC Remarks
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
          fields: ['psmbruid', 'psprgref']
        }
      ]
    });

  return psmbrprg;
};