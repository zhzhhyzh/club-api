// Reservation Waiting List

module.exports = (sequelize, Sequelize) => {
  const psresvwl = sequelize.define("psresvwl", {
    pswtlrfn: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Waiting List Reference Number - Auto Generate (UUIDV4)
    },
    pswtlnum: {
      type: Sequelize.INTEGER,
      allowNull: false,
      // Waiting List Reference Number - Auto Generate (Start from 1 Running Number - Reset Daily)
    },
    psmbruid: {
      type: Sequelize.STRING(25),
      defaultValue: ""
      // Member UID
    },
    pswtlprf: {
      type: Sequelize.STRING(10),
      allowNull: false
      // Waiting List Preference - (WTLPREF: T - Table, R - Room , A - Any)
    },
    pswtlpxa: {
      type: Sequelize.INTEGER,
      allowNull: false
      // Pax
    },
    pswtldat: {
      type: Sequelize.DATE,
      allowNull: false
      // Waiting List Date
    },
    pswtlses: {
      type: Sequelize.STRING(10),
      defaultValue: ""
      // Waiting List Session
    },
    pswtlcnm: {
      type: Sequelize.STRING(100),
      allowNull: false
      // Waiting List Contact Person
    },
    pswtlcph: {
      type: Sequelize.STRING(30),
      allowNull: false
      // Waiting List Contact Person Phone
    },
    pswtlcem: {
      type: Sequelize.STRING(100),
      allowNull: false
      // Waiting List Contact Person Email
    },
    pswtlrmk: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Waiting List Remarks
    },
    pswtljrm: {
      type: Sequelize.STRING(1),
      defaultValue: "N"
      // Waiting List Join Room? (YESORNO)
    },
    pswtlsts: {
      type: Sequelize.STRING(10),
      defaultValue: "PEN"
      // Waiting List Status (WTLSTS: PEN - Pending, CMP - Completed, CNL - Cancelled)
    },
    psrsvref: {
      type: Sequelize.STRING(50),
      defaultValue: ""
      // Reservation Reference (After Converted to Reservation then update this field)
    },
    crtuser: {
      type: Sequelize.STRING(255)
      // Creation User
    },
    mntuser: {
      type: Sequelize.STRING(255)
      // Last Maint User
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['pswtlrfn', 'psmbruid', 'psrsvref', 'pswtlnum']
        }
      ]
    });

  return psresvwl;
};