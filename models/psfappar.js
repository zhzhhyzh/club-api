// Gun Parameter

module.exports = (sequelize, Sequelize) => {
  const psfappar = sequelize.define(
    "psfappar",
    {
      psfaptyp: {
        type: Sequelize.STRING(10),
        allowNull: false,
        // Gun Type
      },
      psfapcal: {
        type: Sequelize.STRING(10),
        allowNull: false,
        // Gun Caliber (FAPCAL)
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
          fields: ["psfaptyp"],
        },
      ],
    }
  );

  return psfappar;
};
