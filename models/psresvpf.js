// Reservation File

module.exports = (sequelize, Sequelize) => {
  const psresvpf = sequelize.define("psresvpf", {
    psmbruid: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Member ID
    },
    psrsvcde: {
      type: Sequelize.STRING(10),
      allowNull: false,
      // Reservation Code (Table Code / Room Code)
    },
    psrsvtyp: {
      type: Sequelize.STRING(10),
      allowNull: false
      // Reservation Type (RSVTYPE: R - Room, T - Table)
    },
    psrsvref: {
      type: Sequelize.STRING(50),
      allowNull: false
      // Reservation Reference Number
    },
    psrsvpax: {
      type: Sequelize.INTEGER(),
      allowNull: false,
      // Reservation Pax
    },
    psrsvdat: {
      type: Sequelize.DATE,
      allowNull: false,
      // Reservation Date
    },
    psrsvses: {
      type: Sequelize.STRING(10),
      allowNull: false
      // Reservation Session
    },
    psrsvcnm: {
      type: Sequelize.STRING(100),
      allowNull: false
      // Reservation Contact Person
    },
    psrsvcph: {
      type: Sequelize.STRING(30),
      allowNull: false
      // Reservation Contact Person Phone
    },
    psrsvcem: {
      type: Sequelize.STRING(100),
      allowNull: false
      // Reservation Contact Person Email
    },
    psrsvsts: {
      type: Sequelize.STRING(10),
      defaultValue: "PEN"
      // Reservation Status
    },
    psrsvrmk: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Reservation Remarks
    },
    psrsvarm: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Reservation Admin Remarks
    },
    psrsvpic: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Reservation Admin PIC
    },
    psrsvjrm:{
      type: Sequelize.STRING(1),
      defaultValue: "N"
      // Reservation Join Room? (YESORNO)
    },
    psrsvprf:{
      type: Sequelize.STRING(25),
      defaultValue: ""
      // Reservation Parent Reservation Reference (For Join Room Purpose)
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psrsvref']
        }
      ]
    });

  return psresvpf;
};
