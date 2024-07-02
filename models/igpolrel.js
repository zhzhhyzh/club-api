// i2go Policy Relationship File (Vehicle Number, Policy Number, Policy ID, Policy Version ID)

module.exports = (sequelize, Sequelize) => {
  const igpolrel = sequelize.define(
    "igpolrel",
    {
      igpluuid: {
        type: Sequelize.STRING(50),
        defaultValue: ""
        // Policy UUID (i2go Policy UUID)
      },
      igplpono: {
        type: Sequelize.STRING(20),
        defaultValue: ""
        // Policy No
      },
      igpovrid: {
        type: Sequelize.STRING(50),
        defaultValue: ""
        // Policy Version UUID
      },
      igvhrgno: {
        type: Sequelize.STRING(30),
        defaultValue: ""
        // Vehicle Registration No
      }
    },
    { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ["igpluuid", "igplpono", "igpovrid", "igvhrgno"],
        },
      ],
    }
  );

  return igpolrel;
};
