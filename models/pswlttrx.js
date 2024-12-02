// Member Wallet Transaction

module.exports = (sequelize, Sequelize) => {
  const pswlttrx = sequelize.define("pswlttrx", {
    psmbruid: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Member ID
    },
    pswltref: {
      type: Sequelize.STRING(255),
      allowNull: false
      // Wallet Reference -- UUIDV4
    },
    pstrxref: {
      type: Sequelize.STRING(255),
      allowNull: false
      // Transaction Reference -- UUIDV4
    },
    pstrnscd: {
      type: Sequelize.STRING(10),
      allowNull: false
      // Transaction Code
    },
    pstrxamt: {
      type: Sequelize.DECIMAL(15, 2),
      allowNull: false
      // Transaction Amount
    },
    pstrxcbl: {
      type: Sequelize.DECIMAL(15, 2),
      defaultValue: 0
      // Current balance
    },
    pstrxsts: {
      type: Sequelize.STRING(10),
      defaultValue: "C"
      // Transaction Status (TRXSTS: C - Completed, V - Voided, P - Pending)
    },
    pstrxdat: {
      type: Sequelize.DATE,
      defaultValue: new Date()
      // Transaction Date
    },
    pstrxext: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // External Reference -- Link to Order / external order
    },
    pstrxrrf: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Transaction Related Reference -- UUIDV4 -- Link back to pswlttrx.pstrxref
    },
    pstrxrmk: {
      type: Sequelize.TEXT
      // Transaction Remarks -- For Manual Adjustment
    },
    pstrxpic: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Transaction PIC - For Manual Adjustment
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psmbruid', 'pswltref', 'pstrxref', 'pstrnscd']
        }
      ]
    });

  return pswlttrx;
};