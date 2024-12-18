// Facility Parameter

module.exports = (sequelize, Sequelize) => {
  const psfcspar = sequelize.define(
    "psfcspar",
    {
      psfaccde: {
        type: Sequelize.STRING(10),
        allowNull: false,
        // Facility Code
      },
      psfcstie: {
        type: Sequelize.STRING(10),
        allowNull: false,
        // Faclity Description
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

  return psfcspar;
};
