// i2go Vehicle File

module.exports = (sequelize, Sequelize) => {
  const igvehmas = sequelize.define(
    "igvehmas",
    {
      igpluuid: {
        type: Sequelize.STRING(50),
        allowNull: false,
        // Policy UUID (i2go Policy UUID)
      },
      igvhrgno: {
        type: Sequelize.STRING(30),
        // Vehicle Registration No
      },
      igvhenno: {
        type: Sequelize.STRING(50),
        // Vehicle Engine No
      },
      igvhchno: {
        type: Sequelize.STRING(50),
        // Vehicle Chassis No
      },
      igvhnvic: {
        type: Sequelize.STRING(50),
        // NVIC (ISM generated)
      },
      igvhmake: {
        type: Sequelize.STRING(50),
        // Vehicle Maker
      },
      igvhmodl: {
        type: Sequelize.STRING(50),
        // Vehicle Model
      },
      igvhmfyr: {
        type: Sequelize.STRING(4),
        // Vehicle Manufactured Year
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
          fields: ["igpluuid"],
        },
      ],
    }
  );

  return igvehmas;
};
