// Firearm Possession Information

module.exports = (sequelize, Sequelize) => {
  const psmbrfap = sequelize.define(
    "psmbrfap",
    {
      psaplref: {
        type: Sequelize.STRING(255),
        allowNull: false,
        // Application Reference
      },
      psmbruid: {
        type: Sequelize.STRING(255),
        // Applicant Member ID
      },
      psfapcal: {
        type: Sequelize.STRING(10),
        allowNull: false,
        // Firearm Calibre ( Gencode - FAPCAL )
      },
      psfaptyp: {
        type: Sequelize.STRING(255),
        allowNull: false,
        // Firearm Type
      },
      psfapmke: {
        type: Sequelize.STRING(255),
        allowNull: false,
        // Firearm Make
      },
      psfapsnm: {
        type: Sequelize.STRING(255),
        allowNull: false,
        // Firearm Serial Number
      },
      psdocfnm: {
        type: Sequelize.STRING(255),
        defaultValue: ""
        // Firearm License Document
      },
      psdoclic: {
        type: Sequelize.STRING(255),
        defaultValue: ""
        // Firearm License Number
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
          fields: ["psaplref", "psmbruid", "psfapsnm"],
        },
      ],
    }
  );

  return psmbrfap;
};
