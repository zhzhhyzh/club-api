// Member Transaction

module.exports = (sequelize, Sequelize) => {
  const psmbrtrx = sequelize.define("psmbrtrx", {
    psmbruid: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Member ID
    },
    pstrxref: {
      type: Sequelize.STRING(50),
      // Transaction Reference
    },
    psordref: {
      type: Sequelize.STRING(50),
      // allowNull: false
      // Order Reference Number
    },
    pspayref: {
      type: Sequelize.STRING(50),
      // Payment Reference Number
    },
    pstrxsts: {
      type: Sequelize.STRING(10),
      defaultValue: "C"
      // Payment Status ( General Code - TRXSTS )
    },
    pstrxstd: {
      type: Sequelize.DATE,
      defaultValue: new Date()
      // Payment Status Date
    },
    pstrxdat: {
      type: Sequelize.DATE,
      defaultValue: new Date()
      // Payment Date
    },
    psextref: {
      type: Sequelize.STRING(255),
      // External Reference
    },
    pstrxamt: {
      type: Sequelize.DECIMAL(15, 2),
      allowNull: false,
      // Transaction Amount
    },
    pstrxcde: {
      type: Sequelize.STRING(10),
      defaultValue: '10',
      // Transaction Code
    },
    // pstrxpdc: {
    //   type: Sequelize.DECIMAL(15, 2),
    //   // Point Discount Amount
    // },
    // pstrxpst: {
    //   type: Sequelize.BIGINT(),
    //   // Point Spent
    // },
    // pstrxvdc: {
    //   type: Sequelize.DECIMAL(15, 2),
    //   // Voucher Discount Amount
    // },
    // psvchcde: {
    //   type: Sequelize.STRING(35),
    //   // Voucher Code
    // },
    // pstrxdrf: {
    //   type: Sequelize.STRING(255),
    //   // Discount Reference
    // },
    pstrxter: {
      type: Sequelize.STRING(10),
      // Member Tier ( General Code - TRXUTP )
    },
    pstrxorf: {
      type: Sequelize.STRING(50),
      // Other Reference
    },
    pstrxrmk: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Transaction Remarks
    },
    pscamcde: {
      type: Sequelize.STRING(25),
      defaultValue: ""
      // Earning Campaign Code
    },
    psentsqn: {
      type: Sequelize.INTEGER,
      defaultValue: 0
      // Earning Campaign Sequence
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
          fields: ['psmbruid', 'pstrxref']
        }
      ]
    });

  return psmbrtrx;
};