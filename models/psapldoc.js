// Application Documents

module.exports = (sequelize, Sequelize) => {
  const psapldoc = sequelize.define(
    "psapldoc",
    {
      psaplref: {
        type: Sequelize.STRING(255),
        allowNull: false,
        // Application Reference
      },
      psdocnme: {
        type: Sequelize.STRING(255),
        // Document Name
      },
      psdocdsc: {
        type: Sequelize.STRING(255),
        defaultValue: ""
        // Document Description
      },
      psdoctyp: {
        type: Sequelize.STRING(10),
        allowNull: false,
        // Document Type (DOCTYP)
      },
      psdocsqn: {
        type: Sequelize.NUMBER,
        defaultValue: 1,
        // Document Sequence Number
      },
      psdocsts: {
        type: Sequelize.STRING(10),
        defaultValue: "Y"
        // Document Status
      },
      crtuser: {
        type: Sequelize.STRING(255)
        // Creation User
      },
      mntuser: {
        type: Sequelize.STRING(255)
        // Maintenance User
      }
    },
    { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ["psaplref", "psdocnme"],
        },
      ],
    }
  );

  return psapldoc;
};
