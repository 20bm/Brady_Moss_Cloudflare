'''
Brady Moss
Scene description: A sunny day in a little fantasy like town with houses,
 flowers, trees, and clouds

Improvements made:
I broke the big draw_scene function into smaller helper functions that each do
one job 
I removed the copy and pasted code by making draw house and draw flower take
parameters for position, size, and color, so one function can draw many
different versions. Because the code is now reusable, I was able to make the
scene bigger by adding a second row of smaller houses, trees, more flowers,
and clouds using the same functions.

'''


# loads the Turtle graphics module, which is a built-in library in Python
import turtle
import math

def setup_turtle():
    """Initialize turtle with standard settings"""
    t = turtle.Turtle()
    t.speed(0)  # Fastest speed
    screen = turtle.Screen()
    screen.title("Turtle Graphics Assignment")
    return t, screen


def draw_rectangle(t, width, height, fill_color=None):
    """Draw a rectangle with optional fill"""
    if fill_color:
        t.fillcolor(fill_color)
        t.begin_fill()
    for _ in range(2):
        t.forward(width)
        t.right(90)
        t.forward(height)
        t.right(90)
    if fill_color:
        t.end_fill()

def draw_square(t, size, fill_color=None):
    """Draw a square with optional fill"""
    if fill_color:
        t.fillcolor(fill_color)
        t.begin_fill()
    for _ in range(4):
        t.forward(size)
        t.right(90)
    if fill_color:
        t.end_fill()


def draw_triangle(t, size, fill_color=None):
    """Draw an equilateral triangle with optional fill"""
    if fill_color:
        t.fillcolor(fill_color)
        t.begin_fill()
    for _ in range(3):
        t.forward(size)
        t.left(120)
    if fill_color:
        t.end_fill()


def draw_circle(t, radius, fill_color=None):
    """Draw a circle with optional fill"""
    if fill_color:
        t.fillcolor(fill_color)
        t.begin_fill()
    t.circle(radius)
    if fill_color:
        t.end_fill()


def draw_polygon(t, sides, size, fill_color=None):
    """Draw a regular polygon with given number of sides"""
    if fill_color:
        t.fillcolor(fill_color)
        t.begin_fill()
    angle = 360 / sides
    for _ in range(sides):
        t.forward(size)
        t.right(angle)
    if fill_color:
        t.end_fill()

def draw_curve(t, length, curve_factor, segments=10, fill_color=None):
    """
    Draw a curved line using small line segments
    
    Parameters:
    - t: turtle object
    - length: total length of the curve
    - curve_factor: positive for upward curve, negative for downward curve
    - segments: number of segments (higher = smoother curve)
    - fill_color: optional color to fill if creating a closed shape """
    if fill_color:
        t.fillcolor(fill_color)
        t.begin_fill()
        
    segment_length = length / segments
    # Save the original heading
    original_heading = t.heading()
    
    for i in range(segments):
        # Calculate the angle for this segment
        angle = curve_factor * math.sin(math.pi * i / segments)
        t.right(angle)
        t.forward(segment_length)
        t.left(angle)  # Reset the angle for the next segment
    
    # Reset to original heading
    t.setheading(original_heading)
    
    if fill_color:
        t.end_fill()
        
def jump_to(t, x, y):
    """Move turtle without drawing"""
    t.penup()
    t.goto(x, y)
    t.pendown()


# Helper function for the sky
def draw_sky(t):
    """Set the background color"""
    screen = t.getscreen()
    screen.bgcolor("skyblue")


# Helper function for the grass
def draw_grass(t):
    """Draw the grass across the bottom of the screen"""
    jump_to(t, -500, 0)
    draw_rectangle(t, 1000, 500, "green")


# Helper function for the sun
def draw_sun(t, x, y):
    """Draw a sun at the given spot"""
    # (circle() draws upward from the starting point, so start below the center)
    jump_to(t, x, y)
    draw_circle(t, 50, "yellow")


# Helper function for a house
def draw_house(t, x, y, size, wall_color, roof_color):
    """Draw a house with walls, a roof, and a door.
    x and y are the top left corner of the walls"""
    # Walls
    jump_to(t, x, y)
    draw_square(t, size, wall_color)

    # Roof
    jump_to(t, x, y)
    draw_triangle(t, size, roof_color)

    # Door (it gets bigger or smaller with the house)
    door_width = size * 2 / 9
    door_height = size * 4 / 9
    jump_to(t, x + size * 35 / 90, y - door_height)
    draw_rectangle(t, door_width, door_height, "brown")


# Helper function for a flower
def draw_flower(t, x, y, color):
    """Draw a flower with a stem and a colored head.
    x and y are the top of the stem"""
    # Stem
    jump_to(t, x, y)
    draw_rectangle(t, 4, 40, "darkgreen")

    # Flower head
    jump_to(t, x + 2, y)
    draw_circle(t, 12, color)


# Helper function for a tree
def draw_tree(t, x, y, size):
    """Draw a tree with a trunk and green leaves.
    x and y are the top left of the trunk"""
    # Trunk
    jump_to(t, x, y)
    draw_rectangle(t, size / 4, size, "brown")

    # Leaves
    jump_to(t, x + size / 8, y)
    draw_circle(t, size / 2, "darkgreen")


# Helper function for a cloud
def draw_cloud(t, x, y, size):
    """Draw a cloud made of three white circles"""
    jump_to(t, x, y)
    draw_circle(t, size, "white")
    jump_to(t, x + size, y)
    draw_circle(t, size * 1.3, "white")
    jump_to(t, x + size * 2, y)
    draw_circle(t, size, "white")


# Draws everything from my original Project 2 scene
def draw_original_scene(t):
    """Draw the sky, grass, sun, houses, and flowers from Project 2"""
    draw_sky(t)
    draw_grass(t)

    # Sun in the top right corner
    draw_sun(t, 300, 150)

    # Houses
    draw_house(t, -250, -20, 90, "white", "orange")

    # second house here
    draw_house(t, -50, -20, 90, "white", "orange")

    # third house here
    draw_house(t, 150, -20, 90, "white", "orange")

    # Flowers
    draw_flower(t, -120, 40, "red")

    # flower 2
    draw_flower(t, -80, 40, "pink")

    # flower 3
    draw_flower(t, 80, 40, "purple")

    # Flower 4
    draw_flower(t, 120, 40, "orange")


# Draws the extra stuff to make the scene bigger
def draw_extra_scene(t):
    """Draw clouds, trees, a second row of houses, and more flowers"""
    # Clouds
    draw_cloud(t, -350, 200, 25)
    draw_cloud(t, -50, 250, 20)
    draw_cloud(t, 100, 180, 30)

    # Trees
    draw_tree(t, -400, 10, 60)
    draw_tree(t, 300, 10, 70)
    draw_tree(t, 420, 10, 50)

    # Second row of smaller houses
    draw_house(t, -380, -200, 70, "lightyellow", "red")
    draw_house(t, -180, -200, 70, "lightblue", "brown")
    draw_house(t, 20, -200, 70, "lightyellow", "red")
    draw_house(t, 220, -200, 70, "lightblue", "brown")
    draw_house(t, 380, -200, 70, "lightyellow", "red")

    # Row of flowers at the bottom
    draw_flower(t, -300, -330, "red")
    draw_flower(t, -200, -330, "pink")
    draw_flower(t, -100, -330, "purple")
    draw_flower(t, 0, -330, "orange")
    draw_flower(t, 100, -330, "yellow")
    draw_flower(t, 200, -330, "red")
    draw_flower(t, 300, -330, "pink")


#YOU MUST add function calls in this draw_scence function defintion
# to create your scence (No statements outside of function definiions)
def draw_scene(t):
    """Draw the original scene and then the extra stuff"""
    draw_original_scene(t)
    draw_extra_scene(t)


# This is the main() function that starts off the execution
def main():
    t, screen = setup_turtle()
    draw_scene(t)
    screen.mainloop()

# if this script is executed, call the main() function
# meaning when is file is run directly
if __name__ == "__main__":
    main()