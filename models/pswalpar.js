// Wallet Parameter

module.exports = (sequelize, Sequelize) => {
  const pswalpar = sequelize.define("pswalpar", {
    pswalcde: {
      type: Sequelize.STRING(10),
      allowNull: false,
      // Wallet Code
    },
    pswaldsc: {
      type: Sequelize.STRING(255),
      allowNull: false
      // Wallet Description
    },
    pswallds: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Wallet Local Description
    },
    pswaltyp: {
      type: Sequelize.STRING(10),
      allowNull: false
      // Wallet Type - WALTTYPE
    },
    pswalsts: {
      type: Sequelize.STRING(1),
      defaultValue: "Y"
      // Wallet Status (YESORNO)
    },
    pswalstd: {
      type: Sequelize.DATE,
      defaultValue: new Date()
      // Wallet Status Date
    },
    pswalcrt: {
      type: Sequelize.STRING(1),
      defaultValue: "Y"
      // Wallet Auto Creation (YESORNO)
    },
    pswaltrf: {
      type: Sequelize.STRING(1),
      defaultValue: "Y"
      // Wallet Transferable
    },
    pswalcsh:{
      type:Sequelize.STRING(1),
      defaultValue: "Y"
    },
    // pswalmax: {
    //   type: Sequelize.DECIMAL(15, 2),
    //   defaultValue: 0
    //   // Wallet Maximum Balance
    // },

    crtuser: {
      type: Sequelize.STRING(255),
      allowNull: false
      // Created User
    },
    mntuser: {
      type: Sequelize.STRING(255),
      allowNull: false
      // Last Maintained User
    },
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['pswalcde', 'pswaltyp']
        }
      ]
    });

  return pswalpar;
};
