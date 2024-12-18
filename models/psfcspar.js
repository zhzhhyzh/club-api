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
      pstiecde: {
        type: Sequelize.STRING(10),
        allowNull: false,
        // Membership Tier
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
          fields: ["psfaccde", "pstiecde"],
        },
      ],
    }
  );

  return psfcspar;
};
