'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    try {
      // Check if the column exists
      const tableDescription = await queryInterface.describeTable('users');
      
      if (tableDescription.wallet_address) {
        // Rename the column from wallet_address to public_address
        await queryInterface.renameColumn('users', 'wallet_address', 'public_address');
        console.log('Successfully renamed wallet_address to public_address');
      } else {
        console.log('wallet_address column not found, assuming it\'s already renamed');
      }
    } catch (error) {
      console.error('Migration error:', error);
      throw error;
    }
  },

  async down(queryInterface, Sequelize) {
    try {
      // Rename back from public_address to wallet_address
      await queryInterface.renameColumn('users', 'public_address', 'wallet_address');
    } catch (error) {
      console.error('Rollback error:', error);
      throw error;
    }
  }
};
