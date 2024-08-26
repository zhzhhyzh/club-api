// Member Vouchers QR Code or Code

module.exports = (sequelize, Sequelize) => {
  const psmbrqrc = sequelize.define("psmbrqrc", {
    psmbruid: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Member ID
    },
    psvchref: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Voucher Reference
    },
    psqrcuid: {
      type: Sequelize.STRING(10),
      allowNull: false
      // Redeem UID
    },
    psqrcexp: {
      type: Sequelize.DATE,
      allowNull: false,
      // Expiry Date
    },
    psqrcsts: {
      type: Sequelize.STRING(1),
      // Voucher Status ( General Code - YESORNO, Y - Yes, N - No )
    },
    psqrcusd: {
      type: Sequelize.DATE,
      // Voucher Used Date
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psmbruid', 'psvchcde', 'psqrcuid']
        }
      ]
    });

  return psmbrqrc;
};