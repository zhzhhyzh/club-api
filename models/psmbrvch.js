// Member Vouchers

module.exports = (sequelize, Sequelize) => {
  const psmbrvch = sequelize.define("psmbrvch", {
    psmbruid: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Member ID
    },
    psvchcde: {
      type: Sequelize.STRING(35),
      allowNull: false,
      // Voucher Code
    },
    psvchefd: {
      type: Sequelize.DATE,
      allowNull: false
      // Effective Date
    },
    psvchexp: {
      type: Sequelize.DATE,
      // Expiry Date
    },
    psvchref: {
      type: Sequelize.STRING(255),
      // Voucher Reference
    },
    psvchsts: {
      type: Sequelize.STRING(1),
      // Voucher Status ( General Code - VCHSTS, U - Available, R - Used, E - Expired )
    },
    psvchusd: {
      type: Sequelize.DATE,
      // Voucher Used Date
    },
    psvchval: {
      type: Sequelize.INTEGER,
      // Voucher Value
    },
    psvchdtp: {
      type: Sequelize.STRING(10),
      defaultValue: 'VAL',
      // Voucher Discount Type ( General Code - DSCTYPE, VAL - Value, RAT - Percentage )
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
          fields: ['psmbruid', 'psvchcde']
        }
      ]
    });

  return psmbrvch;
};