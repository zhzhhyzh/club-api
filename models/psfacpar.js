// Facility Parameter

module.exports = (sequelize, Sequelize) => {
  const psfacpar = sequelize.define(
    "psfacpar",
    {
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
      psfacext: {
        type: Sequelize.STRING(255),
        allowNull: false,
        //External code
      },
      psfacsts: {
        type: Sequelize.STRING(10),
        allowNull: false,
        //Active status : YESORNO
      },
      psfacexc: {
        type: Sequelize.STRING(255),
        defaultValue: ""
        // Facility External Code 
      },
      crtuser: {
        type: Sequelize.STRING(255),
        // Creation User
      },
      mntuser: {
        type: Sequelize.STRING(255),
        // Maintenance User
      },
    },
    { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ["psfaccde"],
        },
      ],
    }
  );

  return psfacpar;
};
