'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('users', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      wallet_address: {
        type: Sequelize.STRING(42),
        allowNull: false,
        unique: true
      },
      username: {
        type: Sequelize.STRING(50),
        unique: true
      },
      role: {
        type: Sequelize.ENUM('user', 'admin'),
        defaultValue: 'user'
      },
      nonce: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: () => Math.floor(Math.random() * 1000000).toString()
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      }
    });

    await queryInterface.addIndex('users', ['wallet_address'], { unique: true });
    await queryInterface.addIndex('users', ['username'], { unique: true });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('users');
  }
};