// i2go Customer File

module.exports = (sequelize, Sequelize) => {
  const igcifmas = sequelize.define(
    "igcifmas",
    {
      igcfuuid: {
        type: Sequelize.STRING(50),
        allowNull: false,
        // Customer UUID (i2go BP UUID)
      },
      igcfname: {
        type: Sequelize.STRING(255),
        allowNull: false,
        // Customer Name
      },
      igcfidno: {
        type: Sequelize.STRING(100),
        allowNull: false,
        // Customer ID No
      },
      igcfphno: {
        type: Sequelize.STRING(30),
        allowNull: false,
        // Customer Phone No
      },
      igcfemal: {
        type: Sequelize.STRING(255),
        allowNull: false,
        // Customer Email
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
          fields: ["igcfuuid"],
        },
      ],
    }
  );

  return igcifmas;
};
