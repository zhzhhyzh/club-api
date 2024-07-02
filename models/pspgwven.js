// Payment Gateway Vendor

module.exports = (sequelize, Sequelize) => {
  const pspgwven = sequelize.define("pspgwven", {
    pspgwcde: {
      type: Sequelize.STRING(10),
      allowNull: false,
      // Payment Gateway Vendor UID - Auto Generated (PGWxxxxxxx)
    },
    pspgwnme: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Payment Gateway Vendor Name
    },
    pspgwlnm: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Payment Gateway Vendor Name (Local)
    },
    pspgwdft: {
      type: Sequelize.STRING(1),
      defaultValue: "N"
      // Payment Gateway Default Gateway Indicator
    },
    pspgwurl: {
      type: Sequelize.TEXT,
      allowNull: false
      // Payment Gateway URL - For Integration Purpose
    },
    pspgwmur: {
      type: Sequelize.TEXT,
      allowNull: false
      // Payment Gateway Main Website - For Information Purpose
    },
    pspgwhrq: {
      type: Sequelize.STRING(1),
      defaultValue: "Y",
      // Data Hashing Required ? - For Integration Purpose
    },
    pspgwsts: {
      type: Sequelize.STRING(1),
      defaultValue: "Y"
      // Payment Gateway Status - YESORNO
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
          fields: ['pspgwcde', 'pspgwnme']
        }
      ]
    });

  return pspgwven;
};