// Transaction code Parameter

module.exports = (sequelize, Sequelize) => {
  const pstrnscd = sequelize.define("pstrnscd", {
    pstrnscd: {
      type: Sequelize.STRING(25),
      allowNull: false,
      unique: 'unique_key'
      // Transaction Code
    },
    pstrndsc: {
      type: Sequelize.STRING(255),
      allowNull:false,
      // Transaction Description
    },
    pstrnlds: {
      type: Sequelize.STRING(255),
      // Transaction Local Description
    },
    pstrnaft: {
      type: Sequelize.STRING(10),
      allowNull:false,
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
    },
    mntuser: {
      type: Sequelize.STRING(255)
      // Last Maint User
    }
  }, { freezeTableName: true },
    {
      uniqueKeys: {
        unique_key: {
          fields: [
            'prtrnscod'
          ]
        }
      },
      indexes: [
        {
          unique: true,
          fields: ['prtrnscd']
        }
      ]
    });

  return pstrnscd;
};