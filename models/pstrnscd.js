// Transaction Code File

module.exports = (sequelize, Sequelize) => {
  const pstrnscd = sequelize.define("pstrnscd", {
      pstrnscd: {
          type: Sequelize.STRING(10),
          // Transaction Code
      },
      pstrndsc: {
          type: Sequelize.STRING(255),
          allowNull: false
          // Transaction Code Description
      },
      pstrnlds: {
          type: Sequelize.STRING(255),
          // Transaction Code Local Description
      },
      pstrndcr: {
          type: Sequelize.STRING(2),
          allowNull: false,
          // Debit or Credit Indicator (GENCODE-TRNSDORC)
      },
      pstrnaf1: {
          type: Sequelize.STRING(10),
          allowNull: false,

          // Affect Code 1 
      },
      // pstrnaf2: {
      //     type: Sequelize.STRING(10)
      //     // Affect Code 2
      // },
      // pstrnaf3: {
      //     type: Sequelize.STRING(10)
      //     // Affect Code 3
      // },
      pstrntyp: {
          type: Sequelize.STRING(10),
          allowNull: false,

          // Transaction Type (GENCODE - TRNSTYPE)
      },
      pstrnrev: {
          type: Sequelize.STRING(10)
          // Transaction Reversal Code
      },
      // pstrnpsq: {
      //     type: Sequelize.INTEGER,
      //     // allowNull: false,

      //     // Posting Sequence
      // },
      pstrnarb: {
          type: Sequelize.STRING(1),
          defaultValue:'Y',
          // Exclude From Statement (GENCODE - YESORNO)
      },
      pstrnect: {
          type: Sequelize.STRING(1),
          defaultValue:'Y',

          // Error Correction TC (GENCODE - YESORNO)
      },
      crtuser: {
          type: Sequelize.STRING(255)
          // Creation User
      },
      mntuser: {
          type: Sequelize.STRING(255)
          // Maintenance User
      }
  }, { freezeTableName: true },
      {
          indexes: [
              {
                  unique: true,
                  fields: [
                      'pstrnscd'
                  ]
              }
          ]
      });

  return pstrnscd;
};
