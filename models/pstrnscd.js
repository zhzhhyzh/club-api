// Transaction code Parameter

module.exports = (sequelize, Sequelize) => {
<<<<<<< HEAD
  const pstrnscd = sequelize.define("pstrnscd", {
    pstrnscd: {
      type: Sequelize.STRING(25),
      allowNull: false,
      unique: 'unique_key'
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
    pstrnaft: {
      type: Sequelize.STRING(10),
      allowNull: false,
      // Transaction Affect Code ( General Code - AFTCDE, BL - Balance, FE - Fee, TX - Tax )
    },
    pstrnaf2: {
      type: Sequelize.STRING(10),
      // Transaction Affect Code 2 ( General Code - AFTCDE,  BL - Balance, FE - Fee, TX - Tax )
    },
    pstrnaf3: {
      type: Sequelize.STRING(10),
      // Transaction Affect Code 3 ( General Code - AFTCDE, BL - Balance, FE - Fee, TX - Tax )
    },
    pstrndrc: {
      type: Sequelize.STRING(2),
      allowNull: false
      // Transaction Debit or Credit Code ( General Code - DRCRCDE, D- Debit, C - Credit )
    },
    pstrnrec: {
      type: Sequelize.STRING(25),
      // Transaction Reversal Code 
    },
    crtuser: {
      type: Sequelize.STRING(255)
      // Creation User
=======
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
>>>>>>> 6bb9a546483f71323c84d48bed900fe1e94f20ca
    },
    { freezeTableName: true },
    {
<<<<<<< HEAD
      indexes: [
        {
          unique: true,
          fields: ['pstrnscd']
        }
      ]
    });
=======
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
>>>>>>> 6bb9a546483f71323c84d48bed900fe1e94f20ca

  return pstrnscd;
};
