// Facility Parameter

module.exports = (sequelize, Sequelize) => {
    const psenthis = sequelize.define("psfacpar", {
      psfaccde: {
        type: Sequelize.STRING(10),
        allowNull: false,
        // Facility Code
      },
      psfacdsc: {
        type: Sequelize.STRING(255),
        allowNull: false,
        // Faclity Description
      },
      psfaclds: {
        type: Sequelize.STRING(255),
        // allowNull: false
        // Faclity Local Description
      },
      psfactyp: {
        type: Sequelize.STRING(10),
        allowNull: false
        // Facility Type
      },
      psfacsts: {
        type: Sequelize.STRING(1),
        defaultValue: "Y"
        // Facility Status
      },
      psfacstd: {
        type: Sequelize.DATE,
        default: new Date(),
        // Facility Status Date
      },
      psfacrsv: {
        type: Sequelize.STRING(1),
        // Facility Reservable
      },
      psfacrmk: {
        type: Sequelize.TEXT,
        defaultValue: ""
        // Facility Remarks
      },
      psfaccap: {
        type: Sequelize.INTEGER,
        defaultValue: 0
        // Facility Maximum Capacity
      },
      psfacmsp: {
        type: Sequelize.DECIMAL(15,2),
        defaultValue: 0
        // Facility Minimum Spending
      },
      psfacepy: {
        type: Sequelize.STRING(1),
        defaultValue: ""
        // Facility Payable by Wallet?
      },
    }, { freezeTableName: true },
      {
        indexes: [
          {
            unique: true,
            fields: ['psfaccde']
          }
        ]
      });
  
    return psenthis;
  };
