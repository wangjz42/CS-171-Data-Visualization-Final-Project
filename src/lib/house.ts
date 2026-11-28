// House arrow used for rent change (step 5d), shared by the county map and the region list.
// Unit coordinates: body 1 wide, shape 1 tall, centered on 0,0, with a tall roof (the arrowhead)
// overhanging the body. Draw with scale(bodyWidth, height) (negative height = falling arrow), so the
// width can encode the value while every house keeps the same height.
export const HOUSE = 'M0,-0.5 L0.68,-0.05 L0.5,-0.05 L0.5,0.5 L-0.5,0.5 L-0.5,-0.05 L-0.68,-0.05 Z';
export const ROOF = 0.68; // roof half-width per unit of body width
