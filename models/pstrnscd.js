// Transaction code Parameter

module.exports = (sequelize, Sequelize) => {
  const pstrnscd = sequelize.define(
    "pstrnscd",
    {
      pstrnscd: {
        type: Sequelize.STRING(25),
        allowNull: false,
        unique: "unique_key",
        // Transaction Code
      },
      pstrndsc: {
        type: Sequelize.STRING(255),
        allowNull: false,
        // Transaction Description
      },
      pstrnlds: {
        type: Sequelize.STRING(255),
        // Transaction Local Description
      },
      pstrnaf1: {
        type: Sequelize.STRING(10),
        allowNull: false,
        // Transaction Affect Code ( General Code - AFTCDE, BL - Balance, FE - Fee, TX - Tax )
      },

      pstrndrc: {
        type: Sequelize.STRING(2),
        allowNull: false,
        // Transaction Debit or Credit Code ( General Code - DRCRCDE, D- Debit, C - Credit )
      },
      pstrnarb: {
        type: Sequelize.STRING(1),
        defaultValue: "Y",
        // Exclude From Statement (GENCODE - YESORNO)
      },
      pstrnect: {
        type: Sequelize.STRING(1),
        defaultValue: "Y",

        // Error Correction TC (GENCODE - YESORNO)
      },
      pstrnrec: {
        type: Sequelize.STRING(25),
        // Transaction Reversal Code
      },
      crtuser: {
        type: Sequelize.STRING(255),
        // Creation User
      },
      mntuser: {
        type: Sequelize.STRING(255),
        // Last Maint User
      },
    },
    { freezeTableName: true },
    {
      uniqueKeys: {
        unique_key: {
          fields: ["prtrnscod"],
        },
      },
      indexes: [
        {
          unique: true,
          fields: ["prtrnscd"],
        },
      ],
    }
  );

  return pstrnscd;
};
